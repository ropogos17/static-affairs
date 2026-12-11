"""Exercise the Ubuntu deployment script without Docker or a VPS."""

import fcntl
import os
from pathlib import Path
import shlex
import subprocess
import sys
import tempfile
import unittest


SCRIPT = Path(__file__).resolve().parents[1] / "deploy/static-affairs-deploy"
REPOSITORY = "ghcr.io/ropogos17/static-affairs@sha256:"
BASELINE, RELEASE, NEXT_RELEASE = (REPOSITORY + char * 64 for char in "abc")

FAKE_COMMAND = r"""
import os
from pathlib import Path
import sys

command = Path(sys.argv[0]).name
args = sys.argv[1:]
running = Path("running")
if command == "sleep":
    sys.exit(0)
if command == "timeout":
    assert args[:1] == ["--kill-after=5s"] and args[1].endswith("s")
    os.execvp(args[2], args[2:])
if command == "flock":
    import fcntl
    assert args[:2] == ["-w", "5"]
    try:
        fcntl.flock(int(args[2]), fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        sys.exit(1)
    sys.exit(0)
if command == "mv":
    assert args[:2] == ["-fT", "--"]
    if "STATIC_AFFAIRS_IMAGE=" + os.environ.get("COMMIT_FAILURE", "unused") + "\n" in Path(args[-2]).read_text():
        sys.exit(1)
    os.replace(args[-2], args[-1])
    sys.exit(0)
if command == "curl":
    assert args[-1] == "http://127.0.0.1:3100/en"
    assert args[args.index("--max-time") + 1] == "3"
    print("302" if running.read_text() in os.environ.get("UNHEALTHY", "").split() else "200", end="")
    sys.exit(0)

assert args[:2] == ["--host", "unix:///var/run/docker.sock"]
args = args[2:]
with Path("docker.log").open("a") as log:
    print(" ".join(args), file=log)

def image_id(reference):
    return "sha256:" + reference[-64:]

if args[:2] == ["image", "inspect"]:
    if not Path("cached-" + args[-1][-64:]).exists():
        sys.exit(1)
    platform = "linux/arm64" if args[-1] == os.environ.get("WRONG_PLATFORM") else "linux/amd64"
    print(platform, image_id(args[-1]))
elif args[0] == "pull":
    assert args[1:3] == ["--platform", "linux/amd64"]
    if args[-1] == os.environ.get("PULL_FAILURE"):
        sys.exit(1)
    Path("cached-" + args[-1][-64:]).touch()
elif args[0] == "compose":
    assert args[1:3] == ["--project-name", "live-project"]
    assert args[3:5] == ["--project-directory", str(Path.cwd())]
    assert args[5:7] == ["--file", str(Path.cwd() / "existing.yaml")]
    assert args[-1] == "static-affairs"
    if args[7:9] == ["config", "--images"]:
        print("busybox")
        print(os.environ.get("WRONG_COMPOSE_IMAGE") or os.environ["STATIC_AFFAIRS_IMAGE"])
    elif args[7] == "up":
        assert args[8:-1] == ["--detach", "--no-deps", "--no-build", "--pull", "never"]
        target = os.environ["STATIC_AFFAIRS_IMAGE"]
        running.write_text(target)
        if target == os.environ.get("START_FAILURE"):
            sys.exit(1)
    else:
        assert args[7:-1] == ["ps", "--status", "running", "--quiet"]
        print("d" * 64)
elif args[0] == "inspect":
    assert args[-1] == "d" * 64
    assert ".State.Health.Status" in args[args.index("--format") + 1]
    reference = running.read_text()
    health = "healthy"
    if reference == os.environ.get("DOCKER_HEALTH_IMAGE"):
        health = os.environ["DOCKER_HEALTH"]
        if health == "starting":
            polled = Path("docker-health-polled")
            if polled.exists():
                health = "healthy"
            polled.touch()
    print(image_id(reference), "true", health)
else:
    raise AssertionError(args)
"""


class DeploymentTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.directory = Path(temporary.name).resolve()
        commands = self.directory / "bin"
        commands.mkdir()
        command_names = ["docker", "curl", "sleep", "mv"]
        if sys.platform == "darwin":
            command_names += ["flock", "timeout"]
        for name in command_names:
            path = commands / name
            path.write_text(f"#!{sys.executable}\n" + FAKE_COMMAND)
            path.chmod(0o755)
        # Substitute the fixed production paths in a disposable copy.
        self.script = self.directory / SCRIPT.name
        source = SCRIPT.read_text().replace(
            "readonly deploy_dir=/root/static-affairs-deploy",
            f"readonly deploy_dir={shlex.quote(str(self.directory))}",
            1,
        ).replace(
            "export PATH=/usr/sbin:/usr/bin:/sbin:/bin",
            f"export PATH={shlex.quote(str(commands))}:/usr/sbin:/usr/bin:/sbin:/bin",
            1,
        )
        self.script.write_text(source)
        base = self.directory / "existing.yaml"
        base.touch()
        (self.directory / ".static-affairs-compose").write_text(f"live-project\n{base}\n")
        self.state_file = self.directory / ".env"
        self.env_settings = "# Existing settings\nINSTANCE='line one\nline two'\nPORT=3100\n"
        self.state_file.write_text(self.env_settings)
        self.running = self.directory / "running"
        self.running.write_text(BASELINE)
        self.log = self.directory / "docker.log"

    def invoke(self, *args, request="", **environment):
        return subprocess.run(
            ["/bin/bash", "-p", self.script, *args],
            input=request,
            capture_output=True,
            text=True,
            env={**os.environ, **environment},
            timeout=20,
        )

    def deploy(self, image=RELEASE, run=1, **environment):
        return self.invoke(request=f"deploy {image} {run}\n", **environment)

    def state(self):
        lines = self.state_file.read_text().splitlines(keepends=True)
        self.assertEqual(lines[0], "# Static Affairs release state (managed by static-affairs-deploy)\n")
        self.assertEqual("".join(lines[5:]), self.env_settings)
        return dict(line.rstrip("\n").split("=", 1) for line in lines[1:5])

    def assert_success(self, result):
        self.assertEqual(result.returncode, 0, result.stderr)

    def init(self):
        self.assert_success(self.invoke("init", BASELINE))
        self.log.unlink()

    def assert_release(self, active, previous="", run=0, pending=""):
        self.assertEqual(self.state(), {
            "STATIC_AFFAIRS_IMAGE": active,
            "STATIC_AFFAIRS_PREVIOUS_IMAGE": previous,
            "STATIC_AFFAIRS_RUN_NUMBER": str(run),
            "STATIC_AFFAIRS_PENDING_IMAGE": pending,
        })

    def assert_failed_and_restored(self, result):
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Healthy release restored", result.stderr)
        self.assertEqual(self.running.read_text(), BASELINE)
        self.assert_release(BASELINE, run=2)

    def test_strict_request_validation(self):
        for command in (
            f"deploy {RELEASE.upper()} 2",
            f"deploy {RELEASE[:-1]} 2",
            f"deploy {RELEASE.replace('ghcr.io', 'example.com')} 2",
            "deploy ghcr.io/ropogos17/static-affairs:latest 2",
            f"deploy {RELEASE} 02",
            f"deploy {RELEASE} 2; id",
            f"rollback {RELEASE}",
        ):
            with self.subTest(command=command):
                result = self.invoke(request=command + "\n")
                self.assertIn("Invalid deployment request", result.stderr)
                self.assertNotEqual(result.returncode, 0)
        self.assertFalse(self.log.exists())

    def test_initialization_requires_running_image_to_match(self):
        result = self.invoke("init", RELEASE)
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(self.state_file.read_text(), self.env_settings)
        self.assertNotIn("up --detach", self.log.read_text())

    def test_initialization_rejects_stale_env_image_assignment(self):
        contents = self.env_settings + f"export STATIC_AFFAIRS_IMAGE : {RELEASE}\n"
        self.state_file.write_text(contents)
        result = self.invoke("init", BASELINE)
        self.assertIn("Remove existing Static Affairs release assignments", result.stderr)
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(self.state_file.read_text(), contents)
        self.assertFalse(self.log.exists())

    def test_initialization_rejects_compose_image_override(self):
        result = self.invoke("init", BASELINE, WRONG_COMPOSE_IMAGE=RELEASE)
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(self.state_file.read_text(), self.env_settings)
        self.assertNotIn("up --detach", self.log.read_text())

    def test_duplicate_image_assignment_blocks_deploy(self):
        self.init()
        with self.state_file.open("a") as settings:
            settings.write(f"STATIC_AFFAIRS_IMAGE={NEXT_RELEASE}\n")
        result = self.deploy()
        self.assertNotEqual(result.returncode, 0)
        self.assertFalse(self.log.exists())

    def test_missing_state_blocks_deploy(self):
        result = self.deploy()
        self.assertNotEqual(result.returncode, 0)
        self.assertFalse(self.log.exists())

    def test_success_and_stale_request(self):
        self.init()
        self.assert_success(self.deploy(run=9))
        self.assert_release(RELEASE, previous=BASELINE, run=9)
        self.assertEqual(self.running.read_text(), RELEASE)
        self.log.unlink()
        result = self.deploy(NEXT_RELEASE, run=8)
        self.assert_success(result)
        self.assertIn("Skipping stale workflow run", result.stderr)
        self.assertFalse(self.log.exists())

    def test_pull_failure_keeps_prior_release_and_blocks_stale_request(self):
        self.init()
        result = self.deploy(run=2, PULL_FAILURE=RELEASE)
        self.assertNotEqual(result.returncode, 0)
        self.assertNotIn("up --detach", self.log.read_text())
        self.assert_release(BASELINE, run=2)
        self.assert_success(self.deploy(NEXT_RELEASE, run=1))
        self.assertEqual(self.running.read_text(), BASELINE)

    def test_incorrect_platform_is_rejected(self):
        self.init()
        result = self.deploy(WRONG_PLATFORM=RELEASE)
        self.assertNotEqual(result.returncode, 0)
        self.assertNotIn("up --detach", self.log.read_text())

    def test_health_failure_rolls_back_but_reports_failure(self):
        self.init()
        self.assert_failed_and_restored(self.deploy(run=2, UNHEALTHY=RELEASE))

    def test_waits_until_docker_reports_healthy(self):
        self.init()
        self.assert_success(self.deploy(DOCKER_HEALTH_IMAGE=RELEASE, DOCKER_HEALTH="starting"))
        self.assertTrue((self.directory / "docker-health-polled").exists())
        self.assert_release(RELEASE, previous=BASELINE, run=1)

    def test_docker_unhealthy_with_http_200_rolls_back_after_bounded_wait(self):
        self.init()
        result = self.deploy(run=2, DOCKER_HEALTH_IMAGE=RELEASE, DOCKER_HEALTH="unhealthy")
        self.assert_failed_and_restored(result)
        inspections = [line for line in self.log.read_text().splitlines() if line.startswith("inspect ")]
        self.assertEqual(len(inspections), 31)  # 30 for the candidate, one for rollback.

    def test_missing_docker_healthcheck_rolls_back(self):
        self.init()
        result = self.deploy(run=2, DOCKER_HEALTH_IMAGE=RELEASE, DOCKER_HEALTH="none")
        self.assert_failed_and_restored(result)

    def test_partial_start_failure_rolls_back_but_reports_failure(self):
        self.init()
        self.assert_failed_and_restored(self.deploy(run=2, START_FAILURE=RELEASE))

    def test_state_commit_failure_rolls_back_but_reports_failure(self):
        self.init()
        self.assert_failed_and_restored(self.deploy(run=2, COMMIT_FAILURE=RELEASE))

    def test_failed_rollback_leaves_recoverable_state(self):
        self.init()
        result = self.deploy(run=2, UNHEALTHY=f"{BASELINE} {RELEASE}")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Rollback failed", result.stderr)
        self.assert_release(BASELINE, run=2, pending=RELEASE)
        self.assert_success(self.invoke("recover"))
        self.assert_release(BASELINE, run=2)
        self.assertEqual(self.running.read_text(), BASELINE)

    def test_interrupted_deploy_is_recovered_before_retry(self):
        self.init()
        self.state_file.write_text(self.state_file.read_text().replace(
            "STATIC_AFFAIRS_PENDING_IMAGE=\n", f"STATIC_AFFAIRS_PENDING_IMAGE={RELEASE}\n"
        ))
        self.running.write_text(RELEASE)
        result = self.deploy(NEXT_RELEASE, run=2)
        self.assert_success(result)
        self.assertIn("Healthy release restored", result.stderr)
        self.assert_release(NEXT_RELEASE, previous=BASELINE, run=2)

    def test_manual_rollback_preserves_run_watermark(self):
        self.init()
        self.assert_success(self.deploy(run=2))
        self.assert_success(self.invoke("rollback"))
        self.assert_release(BASELINE, previous=RELEASE, run=2)
        self.assertEqual(self.running.read_text(), BASELINE)

    def test_lock_contention_keeps_release_unchanged(self):
        self.init()
        with (self.directory / ".static-affairs-deploy.lock").open("w") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            result = self.deploy()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("holds the lock", result.stderr)
        self.assertFalse(self.log.exists())
        self.assert_release(BASELINE)


if __name__ == "__main__":
    unittest.main()
