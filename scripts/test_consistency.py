"""Guards for the 2026-12-01 audit: each test pins one defect so it cannot come back."""
import json
import os
import re
import subprocess
import sys
import tempfile
import textwrap
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))


def _fake_sentrux(tmp: Path, body: str) -> list[str]:
    script = tmp / "fake_sentrux.py"
    script.write_text(textwrap.dedent(body), encoding="utf-8")
    return [sys.executable, str(script)]


class McpFloorTests(unittest.TestCase):
    """remote/ uses RefreshToken.resource and AuthSettings.validate_token_resource (mcp 1.30+)."""

    PINS = {
        "requirements.txt": r"^mcp>=([\d.]+),<2$",
        "pyproject.toml": r'^mcp = \["mcp>=([\d.]+),<2"\]$',
        "plugins/m1frame/requirements.txt": r"^mcp>=([\d.]+),<2$",
        "plugins/m1frame/scripts/launch.py": r'"mcp": "mcp>=([\d.]+),<2"',
    }

    def test_every_pin_requires_at_least_1_30(self):
        for name, pattern in self.PINS.items():
            with self.subTest(file=name):
                text = (ROOT / name).read_text(encoding="utf-8")
                match = re.search(pattern, text, re.M)
                self.assertIsNotNone(match, f"no mcp pin found in {name}")
                floor = tuple(int(p) for p in match.group(1).split(".")[:2])
                self.assertGreaterEqual(floor, (1, 30), f"{name} allows mcp {match.group(1)}")


class DocumentedToolCountTests(unittest.TestCase):
    DOCS = ("MANUAL.md", ".claude/commands/m1-studio.md")
    CLAIM = re.compile(r"\b(\d+)(?:-tool\b| tools\b| auditable tools\b)")

    def test_docs_state_the_registered_tool_count(self):
        from tools import default_registry
        registered = len(default_registry().list())
        for name in self.DOCS:
            text = (ROOT / name).read_text(encoding="utf-8")
            claims = [int(n) for n in self.CLAIM.findall(text)]
            with self.subTest(file=name):
                self.assertTrue(claims, f"{name} no longer states a tool count")
                self.assertEqual(set(claims), {registered},
                                 f"{name} claims {sorted(set(claims))}, registry has {registered}")


class SensorPathScrubTests(unittest.TestCase):
    def test_no_absolute_path_reaches_callers(self):
        from sensors.sentrux import _ROOT, SensorResult
        home = Path.home()
        scanned = str(_ROOT / "agents")
        result = SensorResult(
            command=[str(home / "bin" / "sentrux.exe"), "mcp"], available=True, ok=True,
            data={"scanned": scanned, "nested": [{"at": (_ROOT / "tools").as_posix()}]},
            raw=json.dumps({"scanned": scanned}),
            error=f"failed to start: {home / 'bin' / 'sentrux.exe'}")
        blob = json.dumps(result.to_dict())
        for leaked in {str(_ROOT), _ROOT.as_posix(), str(home), home.as_posix()}:
            self.assertNotIn(leaked.replace("\\", "\\\\"), blob)
            self.assertNotIn(leaked, blob)
        self.assertEqual(result.to_dict()["data"]["scanned"], "./agents".replace("/", os.sep))

    def test_availability_report_has_no_absolute_paths(self):
        from sensors import tools
        from sensors.sentrux import SentruxClient
        with tempfile.TemporaryDirectory() as d:
            argv = _fake_sentrux(Path(d), "print('Usage: sentrux scan [PATH]')\n")
            original = tools.client
            tools.client = lambda timeout=None: SentruxClient(binary=argv)
            try:
                info = tools.sentrux_available()
            finally:
                tools.client = original
        self.assertFalse(Path(info["binary"]).is_absolute())
        self.assertFalse(any(Path(a).is_absolute() for a in info["mcp_command"]))

    def test_mcp_command_only_advertised_for_the_rust_binary(self):
        from sensors import tools
        from sensors.sentrux import SentruxClient
        with tempfile.TemporaryDirectory() as d:
            argv = _fake_sentrux(Path(d), "print('Options:\\n  --json  Output in JSON format')\n")
            original = tools.client
            tools.client = lambda timeout=None: SentruxClient(binary=argv)
            try:
                info = tools.sentrux_available()
            finally:
                tools.client = original
        self.assertEqual(info["flavour"], "python")
        self.assertIsNone(info["mcp_command"])


class SentruxFlavourTests(unittest.TestCase):
    def test_failed_probe_is_unknown_and_never_launches_mcp(self):
        from sensors.sentrux import FLAVOUR_UNKNOWN, SentruxClient
        with tempfile.TemporaryDirectory() as d:
            client = SentruxClient(binary=_fake_sentrux(Path(d), "import sys\nsys.exit(2)\n"))
            self.assertEqual(client.flavour(), FLAVOUR_UNKNOWN)
            result = client.scan(".")
        self.assertFalse(result.ok)
        self.assertNotIn("mcp", result.command)
        self.assertIn("could not identify", result.error)

    def test_timed_out_probe_is_unknown(self):
        from sensors.sentrux import FLAVOUR_UNKNOWN, SentruxClient
        with tempfile.TemporaryDirectory() as d:
            argv = _fake_sentrux(Path(d), "import time\ntime.sleep(30)\n")
            self.assertEqual(SentruxClient(binary=argv, timeout=1).flavour(), FLAVOUR_UNKNOWN)

    def test_probe_does_not_wait_on_an_open_parent_stdin(self):
        # Inside the stdio MCP server, stdin is the protocol stream and stays open.
        # A child that inherits it and reads it blocks until the timeout.
        with tempfile.TemporaryDirectory() as d:
            argv = _fake_sentrux(Path(d), """
                import sys
                sys.stdin.read()
                print("Options:\\n  --json  Output in JSON format")
            """)
            probe = (f"import sys; sys.path.insert(0, {str(ROOT)!r})\n"
                     "from sensors.sentrux import SentruxClient\n"
                     f"print(SentruxClient(binary={argv!r}, timeout=20).flavour())\n")
            parent = subprocess.Popen([sys.executable, "-c", probe], stdin=subprocess.PIPE,
                                      stdout=subprocess.PIPE, text=True)
            try:
                out = parent.stdout.readline()   # parent's stdin stays open until it answers
            finally:
                parent.stdin.close()
                parent.stdout.close()
                parent.wait(timeout=60)
        self.assertEqual(out.strip(), "python")


class RuntimeSyncTests(unittest.TestCase):
    def test_shipped_copies_skip_user_state_and_secrets(self):
        sys.path.insert(0, str(ROOT / "plugins" / "m1frame" / "scripts"))
        from sync_runtime import _shipped_copies
        bundle = ROOT / "plugins" / "m1frame" / "runtime"
        if not bundle.is_dir():
            self.skipTest("no bundle in this checkout")
        shipped = {p.relative_to(ROOT).parts for p in _shipped_copies(ROOT, bundle)}
        self.assertTrue(shipped, "the bundle ships no top-level copies to compare")
        for parts in shipped:
            self.assertNotIn(parts[0], {"wiki", "skills", "runs", "workspace"})
            self.assertNotEqual(parts[-1], ".env")


if __name__ == "__main__":
    unittest.main()
