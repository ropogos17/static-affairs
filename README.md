# Static Affairs

A Next.js App Router application with strict TypeScript and Tailwind CSS.

## Local development

Use Node.js `>=22.13.0 <23` and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) to load the English homepage, or
[localhost:3000/de](http://localhost:3000/de) for German.

## Project showcase

Edit the project records in `content/projects/index.ts`. All four initial
entries are drafts and appear in Selected Work and the localized Work pages
when running `npm run dev` with indexing disabled. Set an entry’s
`publication` to `"published"` after approval, then rebuild to include it in
production. Project completion status is tracked independently.

For a protected preview, set `SITE_SHOW_DRAFT_PROJECTS=true` when building
and leave `SITE_INDEXING_ENABLED` unset or set it to `false`. Production-mode
builds default to hiding drafts. The exact value `true` for
`SITE_INDEXING_ENABLED` always hides drafts, even with an invalid or missing
`SITE_ORIGIN`. Rebuild to change visibility.

Preview builds include drafts in Selected Work, Work navigation, and the
localized Work overview and detail routes. The preview pages emit `noindex`
and omit canonicals and language alternate metadata. Draft URLs are always
excluded from the sitemap. Caddy provides access protection for the preview
host. The visibility flag controls which pages the build includes, and
`noindex` tells crawlers to exclude those pages from search results. Neither
setting authenticates visitors.

Descriptions and link labels can be supplied in English and German. Add
approved images under `public/projects/` with their dimensions and localized
alt text in the project record. Use approved HTTPS destinations for external
project links. Invalid links are omitted.

## Public contact configuration

Set `NEXT_PUBLIC_CONTACT_EMAIL` to the approved public email address and
`NEXT_PUBLIC_BOOKING_URL` to the approved external booking URL in `.env.local`
for local development or in the deployment's build environment. Set only the
email address for an email-only launch. Supply a single plain email address
with an ASCII local part (letters, digits, dots, underscores, apostrophes, plus
signs or hyphens) and a domain name. Use an absolute HTTPS booking URL with a
domain name and no credentials. Unset or invalid values hide the corresponding
actions. Rebuild the deployment when these values change.

Before enabling booking, verify that the provider requests the visitor’s name,
email address, and a short project description in both languages.

## Search indexing

Set these variables in the production build environment after the production
domain has been approved.

| Variable | Value |
| --- | --- |
| `SITE_ORIGIN` | Approved absolute HTTPS origin with a domain name and an optional trailing slash. Supply the origin only, without credentials, a path, query, or fragment. |
| `SITE_INDEXING_ENABLED` | Exact value `true` enables indexing of published pages when the origin is valid and Next.js runs in production mode. |

Build previews separately with the indexing flag unset. When `VERCEL_ENV` is
present, only its `production` value allows indexing. Rebuild whenever the
indexing configuration changes.

With indexing disabled, pages emit `noindex`, the sitemap is empty, and
robots.txt allows crawlers to read the page directives. With indexing enabled,
published routes receive canonical URLs and English/German alternates, appear
in the sitemap, and use the approved origin for their Open Graph URLs. Pending
legal pages remain `noindex`, and draft projects are excluded from the sitemap.

## Docker deployment

The target host is Ubuntu 24.04 on `linux/amd64` with Docker 29, Docker Compose,
2 vCPU and 4 GB RAM. The image builds with Node.js 22 and serves the Next.js
standalone output as an unprivileged user. Compose limits the running service
to 512 MiB and restarts it unless it was deliberately stopped. Its HTTP health
check requests `/en` inside the container.

From the repository root, build and start a deployment with indexing disabled.

```sh
SITE_INDEXING_ENABLED=false docker compose up --build --wait
docker compose ps
curl -fsS http://127.0.0.1:3100/en > /dev/null
```

The host port is bound to `127.0.0.1:3100`. Point the host's HTTPS reverse proxy
at `http://127.0.0.1:3100` when serving the site publicly.

For configured builds, export the public contact, indexing, and preview
variables above or put them in a dedicated local `.env.docker` file. Compose
passes these values as build arguments. Rebuild and recreate the container
when a value changes.

```sh
docker compose --env-file .env.docker up --build --wait
```

Use only public values in these arguments. The Docker context includes only
production build inputs and excludes environment files and common credential
files. Keep private files outside the application source and asset directories.

Use `docker compose logs -f web` to follow logs and `docker compose down` to
stop and remove the service.

### GitHub Container Registry

After the verification and Docker CI jobs pass on a push to `main`, the
publishing job builds the `linux/amd64` image, starts it with Compose, and
smoke-tests that same image before pushing it to `ghcr.io/ropogos17/static-affairs`.
Each push uses the full commit SHA as the tag and sets the OCI source and
revision labels. The job summary and outputs include the registry digest and
digest-pinned image reference.

Set public build configuration in **Settings → Secrets and variables → Actions
→ Variables** for the GitHub repository.

| Repository variable | When to set it |
| --- | --- |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Set to the approved public address to enable email contact. |
| `NEXT_PUBLIC_BOOKING_URL` | Set to the approved HTTPS booking URL to enable booking. |
| `SITE_ORIGIN` | Required for indexing. Use the approved HTTPS origin. |
| `SITE_INDEXING_ENABLED` | Defaults to `false`. Set to exactly `true` to opt in after approving the production origin. |
| `SITE_SHOW_DRAFT_PROJECTS` | Defaults to `false`. Set to exactly `true` only when the release image will serve a Caddy-protected preview with indexing disabled. |

These values are built into the image. A configuration change takes effect in
the next image built with the updated variables.

GHCR creates the package with **Private** visibility on first publication. Keep
that visibility in **Package settings**. If the private package already exists,
grant `ropogos17/static-affairs` write access under **Manage Actions access** so
the workflow's `GITHUB_TOKEN` can publish. [GitHub Container Registry documentation](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry)

### Automated VPS deployment

See the [VPS runbook](docs/DEPLOYMENT.md) for opt-in deployment, server setup,
rollback and credential rotation.

## Deployment security and privacy

See the [deployment checklist](docs/SECURITY.md) for response headers, CSP,
HTTPS and HSTS, provider privacy checks, and dependency review.

## Verification

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

The Chromium smoke suite starts the production build on `127.0.0.1:3100`.
When testing configured contact actions, pass the same public contact
environment variables to the build and smoke test commands.
On Linux, use `npx playwright install --with-deps chromium` to install browser
system dependencies as well.

Run `npm start` after building to serve the production build locally.

ESLint 9 is end-of-life. The ESLint 10 upgrade is deferred because
`eslint-plugin-react`, used by `eslint-config-next`, currently declares peer
support through ESLint 9. Revisit the upgrade when the Next.js lint
configuration and its plugins support ESLint 10.

## Continuous integration

GitHub Actions runs on pull requests and pushes to `main`. The CI job runs on
Ubuntu and reads the Node.js version range from `package.json`. It caches npm
downloads using `package-lock.json`, runs `npm ci` and the lint, typecheck,
and build checks, then installs Chromium with its system dependencies and
runs the smoke suite.
CI checks default draft hiding, opt-in draft previews, and indexing precedence
when both flags are set. It uses reserved test domains for the configured
contact links.

The Docker job smoke-tests both indexing modes on pull requests. On `main`, it
checks the indexing-enabled fixture, and the publishing job reuses the same
smoke test against the repository-configured release image. The test checks
container health, the runtime user, the memory and restart settings, the
loopback binding, localized pages, a static asset, and the rendered SEO and
contact settings.

## Project layout

- `src/app/` contains App Router files and global styles.
- `src/components/` is reserved for shared UI, page sections, and component helpers.
- `messages/` contains the English and German translation dictionaries.
- `content/projects/` contains the typed project entries.
- `public/cv/` and `public/projects/` are reserved for public assets.
