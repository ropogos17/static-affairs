# Automated VPS deployment

CI publishes the tested Linux amd64 image to the private
`ghcr.io/ropogos17/static-affairs` package. The deployment job uses that
publication's digest on pushes to `main` when `VPS_DEPLOY_ENABLED=true`. Jobs
run one at a time and check the current `main` SHA before connecting. The VPS
also records the highest accepted CI run number under a lock. Older runs skip,
including after a newer run fails or an operator rolls back. A rerun of the
current `main` commit can retry its run number.

The deployment recreates the existing `static-affairs` service in place, so
expect a brief interruption. It verifies the running image ID and Docker's
`healthy` status, then checks for HTTP 200 at `http://127.0.0.1:3100/en`.
Images without a Docker health check fail verification. Health verification
starts at most 30 attempts within a 60-second polling window. Docker inspection
and HTTP requests each have a three-second timeout, with two seconds between
attempts. A failed start or health check restores the last healthy release
and fails the Actions job even if restoration succeeds.

## One-time VPS setup

Use an existing administrator session or provider console. Keep deployment
disabled during setup. These instructions assume the existing Compose project
uses `/root/static-affairs-deploy` as its project directory, with its Compose
files under that directory, and runs a single `static-affairs` container.
Keep the existing loopback port binding and reverse proxy.

1. Copy the reviewed repository's `deploy/` directory to
   `/root/static-affairs-release-source/deploy/` through your existing
   administrator channel. Run the following as root in Bash on the Ubuntu
   24.04 amd64 host. Ensure the existing Compose files, env files and any
   referenced configuration used by Compose are controlled by root.

   ```bash
   set -euo pipefail
   umask 077
   test "$(uname -m)" = x86_64
   docker compose version
   src=/root/static-affairs-release-source/deploy
   cd /root/static-affairs-deploy
   chown root:root .
   chmod 0700 .
   install -o root -g root -m 0755 "$src/static-affairs-deploy" /usr/local/sbin/static-affairs-deploy
   install -d -o root -g root -m 0755 /usr/local/libexec
   install -o root -g root -m 0755 "$src/static-affairs-ssh" /usr/local/libexec/static-affairs-ssh

   # Select the single running container in the existing deployment directory.
   mapfile -t candidates < <(docker ps --quiet \
     --filter 'label=com.docker.compose.service=static-affairs' \
     --filter 'label=com.docker.compose.project.working_dir=/root/static-affairs-deploy')
   test "${#candidates[@]}" -eq 1
   container=${candidates[0]}
   project=$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}' "$container")
   files=$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project.config_files"}}' "$container")
   IFS=, read -ra discovered_files <<< "$files"
   test -n "$project"
   base=(--project-directory "$PWD" --project-name "$project")
   compose_files=()
   for file in "${discovered_files[@]}"; do
     if [[ $file == "$PWD/.static-affairs-release.yaml" ]]; then continue; fi
     test -f "$file"
     stat -c '%U:%G %a %n' "$file"
     compose_files+=("$file")
     base+=(--file "$file")
   done
   test "${#compose_files[@]}" -gt 0
   printf '%s\n' "$project" "${compose_files[@]}" > .static-affairs-compose
   ```

   Back up the current Compose files and `.env` before editing. Set the image
   and platform on the existing `static-affairs` service in the regular
   Compose files. Remove any later image override for this service, including
   references to the retired `.static-affairs-release.yaml` in `COMPOSE_FILE`.

   ```yaml
   services:
     static-affairs:
       image: "${STATIC_AFFAIRS_IMAGE:?Initialize the Static Affairs release in .env}"
       platform: linux/amd64
   ```

   Remove the old Static Affairs image assignment from the project's `.env`,
   including any previous variable used for the service's image or tag. Keep
   the other settings. If the live deployment uses a custom `--env-file`,
   profiles or exported variables, reproduce the required values in the
   root-controlled project configuration. Initialization adds a managed block
   to the top of `.env`. Its `STATIC_AFFAIRS_IMAGE` is the active digest that
   the regular Compose files use. Deployment, rollback and recovery update
   the same block atomically and preserve the other settings.

2. Create a classic GitHub PAT with `read:packages` for an account that can
   read the private package. Authenticate Docker as root. The token prompt is
   silent, and the credential stays on the VPS in root's Docker configuration.

   ```bash
   install -d -o root -g root -m 0700 /root/.docker
   read -rp 'GHCR username: ' ghcr_user
   read -rsp 'GHCR read token: ' ghcr_token; printf '\n'
   printf '%s' "$ghcr_token" | docker --config /root/.docker login ghcr.io -u "$ghcr_user" --password-stdin
   unset ghcr_token
   ```

   List the running image's registry digests and choose a Static Affairs digest.
   You can also use the published digest from the Actions summary for that image.
   Initialization verifies that the digest resolves to the healthy running
   container and writes the initial rollback baseline. For a server with
   `.static-affairs-release.env` from the earlier script, follow the migration
   below to preserve its release history and CI run watermark.

   ```bash
   docker image inspect --format '{{range .RepoDigests}}{{println .}}{{end}}' \
     "$(docker inspect --format '{{.Image}}' "$container")"
   read -rp 'Running GHCR image reference (name@sha256:...): ' baseline
   /usr/local/sbin/static-affairs-deploy init "$baseline"
   ```

   If the current container uses a local build with no matching GHCR digest,
   schedule a manual migration before enabling CI. Pick a verified published
   digest, keep the old image cached, and use the `base` array from step 1.

   ```bash
   read -rp 'Known-good published GHCR image reference (name@sha256:...): ' baseline
   [[ $baseline =~ ^ghcr\.io/ropogos17/static-affairs@sha256:[0-9a-f]{64}$ ]]
   docker pull --platform linux/amd64 "$baseline"
   STATIC_AFFAIRS_IMAGE="$baseline" docker compose "${base[@]}" \
     up --detach --no-deps --no-build --pull never --wait --wait-timeout 60 static-affairs
   /usr/local/sbin/static-affairs-deploy init "$baseline"
   ```

   If this manual migration fails, restore the backed-up Compose files and
   `.env` before running
   `docker compose "${base[@]}" up --detach --no-deps --no-build --pull never static-affairs`.
   Keep the active and previous image versions in GHCR so rollback can repull
   them if the local cache is pruned. [GHCR authentication and package access](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry)

3. Generate an automation-only key on your admin workstation. The key needs
   an empty passphrase for unattended access. Transfer only
   `static-affairs-ci.pub` to `/root/static-affairs-ci.pub` through the admin
   channel.

   ```bash
   umask 077
   ssh-keygen -t ed25519 -N '' -C static-affairs-ci -f ./static-affairs-ci
   ```

   Back on the VPS, create the dedicated user with its restricted login
   program, root-owned authorized keys and exact sudo rule.

   ```bash
   useradd --system --user-group --no-create-home --home-dir /var/lib/static-affairs-ci \
     --shell /usr/local/libexec/static-affairs-ssh static-affairs-ci
   install -d -o root -g root -m 0755 /var/lib/static-affairs-ci
   install -d -o root -g root -m 0755 /etc/ssh/static-affairs
   printf 'restrict,command="static-affairs-deploy" %s\n' "$(cat /root/static-affairs-ci.pub)" \
     > /etc/ssh/static-affairs/authorized_keys
   chown root:root /etc/ssh/static-affairs/authorized_keys
   chmod 0644 /etc/ssh/static-affairs/authorized_keys

   visudo -cf "$src/static-affairs-ci.sudoers"
   install -o root -g root -m 0440 "$src/static-affairs-ci.sudoers" /etc/sudoers.d/static-affairs-ci
   visudo -c
   id static-affairs-ci
   sudo -l -U static-affairs-ci
   ```

   The account should have only its private group and a single sudo grant for
   `/usr/local/sbin/static-affairs-deploy` with zero arguments. The restricted
   login program passes the original request as data. The root script accepts
   only `deploy IMAGE RUN_NUMBER` through that interface.

4. Append the following user-specific block at the end of
   `/etc/ssh/sshd_config` once. Keep the current admin session open until a
   second session confirms access. If an existing rule also matches the CI user,
   check the effective configuration and reconcile the rules before reloading.

   ```bash
   cp -a /etc/ssh/sshd_config /root/sshd_config.before-static-affairs-ci
   cat >> /etc/ssh/sshd_config <<'SSH_CONFIG'

   Match User static-affairs-ci
       AuthenticationMethods publickey
       PubkeyAuthentication yes
       PasswordAuthentication no
       KbdInteractiveAuthentication no
       AuthorizedKeysFile /etc/ssh/static-affairs/authorized_keys
       AuthorizedKeysCommand none
       TrustedUserCAKeys none
       ForceCommand static-affairs-deploy
       DisableForwarding yes
       PermitTTY no
       PermitTunnel no
       PermitUserRC no
   SSH_CONFIG
   /usr/sbin/sshd -t
   /usr/sbin/sshd -T -C user=static-affairs-ci,host=localhost,addr=127.0.0.1 |
     awk '/^(authenticationmethods|authorizedkeysfile|authorizedkeyscommand|trustedusercakeys|forcecommand|disableforwarding|permittty|permittunnel|permituserrc) /'
   systemctl reload ssh.service
   ```

   Read the Ed25519 host public key from the VPS through the trusted admin
   session or provider console. Use the same hostname or IP and port that the
   runner will use. Copy the resulting line for the GitHub secret.

   ```bash
   read -rp 'VPS hostname or IP used by GitHub: ' vps_host
   read -rp 'VPS SSH port [22]: ' vps_port
   vps_port=${vps_port:-22}
   host_field=$vps_host
   if [[ $vps_port != 22 ]]; then host_field="[$vps_host]:$vps_port"; fi
   awk -v host="$host_field" 'NR == 1 {print host, $1, $2}' /etc/ssh/ssh_host_ed25519_key.pub
   ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
   ```

   Before enabling CI, verify the SSH path using the new key and copied
   known-hosts line on the admin workstation. An invalid command should exit
   nonzero with `Invalid deployment request.` and perform no deployment.

   ```bash
   read -rp 'VPS hostname or IP: ' vps_host
   read -rp 'VPS SSH port [22]: ' vps_port
   read -rp 'Paste the trusted known-hosts line: ' pinned_host
   printf '%s\n' "$pinned_host" > ./static-affairs-known-hosts
   ssh -F /dev/null -nT -i ./static-affairs-ci -p "${vps_port:-22}" \
     -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o GlobalKnownHostsFile=/dev/null \
     -o UserKnownHostsFile=./static-affairs-known-hosts -o HostKeyAlgorithms=ssh-ed25519 \
     "static-affairs-ci@$vps_host" invalid
   ```

## GitHub configuration

Create the **production** environment under **Settings → Environments** and
allow only the `main` branch to deploy. Place the two secrets in that
environment. Configure these variables under **Settings → Secrets and variables
→ Actions → Variables** at repository scope.

| Type | Name | Value |
| --- | --- | --- |
| Repository variable | `VPS_DEPLOY_ENABLED` | Leave unset or `false` until setup is complete. Set to exactly `true` to enable. |
| Repository variable | `VPS_HOST` | SSH hostname or IP. |
| Repository variable | `VPS_SSH_PORT` | SSH port. Defaults to `22`. |
| Production environment secret | `VPS_SSH_PRIVATE_KEY` | Full contents of the dedicated `static-affairs-ci` private key. |
| Production environment secret | `VPS_SSH_KNOWN_HOSTS` | Trusted Ed25519 known-hosts line generated above. |

GitHub supplies `GITHUB_TOKEN` for the registry publishing and branch checks.
The GHCR pull token lives only on the VPS. GitHub stores only the restricted
automation key for SSH access. The next eligible push activates deployment.
After enabling, check the job log and the health endpoint. [GitHub deployment environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)

## Manual rollback and recovery

Set `VPS_DEPLOY_ENABLED=false`, cancel already queued deployment jobs and let
any deployment in progress finish. Use an existing admin session as root.

```bash
cd /root/static-affairs-deploy
head -n 5 .env
/usr/local/sbin/static-affairs-deploy rollback
```

To select a specific known-good published image, use the full digest reference.

```bash
read -rp 'Known-good GHCR image reference (name@sha256:...): ' release
/usr/local/sbin/static-affairs-deploy rollback "$release"
```

The rollback uses the same lock and health checks and preserves the CI run
watermark. It keeps the release it replaces as the previous image. If an
interruption leaves a pending image, or if automatic rollback fails, check
Docker, Compose and registry access before running
`/usr/local/sbin/static-affairs-deploy recover` as root. Recovery reapplies the
last healthy image recorded in the managed block in `.env`. Keep that block
when editing unrelated settings and make those edits while deployments are
disabled and idle. Once a fix is ready, re-enable deployment and push the fix
to `main`.

For manual Compose inspection, use the regular project files with the
project's default `.env`. Clear any inherited image or env-file overrides.
For operations that recreate the service, use `recover` to take the
deployment lock and verify health.

```bash
cd /root/static-affairs-deploy
mapfile -t compose_config < .static-affairs-compose
base=(--project-directory "$PWD" --project-name "${compose_config[0]}")
for file in "${compose_config[@]:1}"; do base+=(--file "$file"); done
env -u STATIC_AFFAIRS_IMAGE -u COMPOSE_ENV_FILES -u COMPOSE_DISABLE_ENV_FILE \
  docker compose "${base[@]}" config --images static-affairs
```

### Migrate earlier release state

With automated deployment disabled and idle, install the updated script and
apply the Compose and `.env` edits from setup step 1. Skip `init`. As root,
merge the earlier state into `.env` under the deployment lock and archive the
old state. Then run `recover` and use the Compose inspection command above
to confirm the resolved image.

```bash
cd /root/static-affairs-deploy
umask 077
flock -w 5 .static-affairs-deploy.lock bash -euc '
  test -f .static-affairs-release.env
  test "$(wc -l < .static-affairs-release.env)" -eq 4
  test ! -e /root/static-affairs-release.env.before-migration
  if [[ -f .env ]] && grep -Eq "^[[:space:]]*(export[[:space:]]+)?STATIC_AFFAIRS_(IMAGE|PREVIOUS_IMAGE|RUN_NUMBER|PENDING_IMAGE)([[:space:]:=]|$)" .env; then
    echo "Remove old release assignments from .env before migrating." >&2
    exit 1
  fi
  temporary=$(mktemp .env.XXXXXX)
  trap "rm -f -- \"\$temporary\"" EXIT
  {
    printf "%s\n" "# Static Affairs release state (managed by static-affairs-deploy)"
    cat .static-affairs-release.env
    if [[ -f .env ]]; then cat .env; fi
  } > "$temporary"
  mv -fT -- "$temporary" .env
  mv -- .static-affairs-release.env /root/static-affairs-release.env.before-migration
'
/usr/local/sbin/static-affairs-deploy recover
```

## Credential rotation

- **SSH client key.** Disable automatic deployment and drain queued and active
  jobs as for manual rollback. Generate a new dedicated Ed25519 key as above
  under a new filename. Transfer its public key through the admin channel.
  Append it with the same restrictions using
  `printf 'restrict,command="static-affairs-deploy" %s\n' "$(cat /root/static-affairs-ci-new.pub)" >> /etc/ssh/static-affairs/authorized_keys`.
  Verify the new key with the invalid-command check, replace
  `VPS_SSH_PRIVATE_KEY`, then remove the old line from the root-owned authorized
  keys file and re-enable deployment. For a compromised key, remove its line
  immediately and terminate any sessions using it.
- **GHCR token.** Issue a replacement read-only PAT and use the login commands
  above as root with the replacement. Verify registry access with
  `docker --config /root/.docker pull --platform linux/amd64 "$baseline"` using
  a known published digest, then revoke the old PAT.
- **SSH host key.** Verify the replacement public key through the provider
  console or an independently trusted admin session. During the overlap,
  `VPS_SSH_KNOWN_HOSTS` may hold both trusted host keys on separate lines. Remove
  the retired line after the server switch. If the old key is compromised,
  remove its line immediately and use only the independently verified
  replacement.

## Server-independent tests

CI runs `python3 tests/test_vps_deploy.py` on Ubuntu. The suite uses temporary
files and stand-ins for Docker and the HTTP endpoint.
