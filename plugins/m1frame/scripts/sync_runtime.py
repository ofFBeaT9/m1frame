"""Synchronize the plugin's code bundle with repository source; never copy user state."""
import argparse
import shutil
from pathlib import Path

CODE_DIRS = ('agents', 'api', 'evals', 'frontdoor', 'gateways', 'remote', 'm1frame', 'modules', 'optimizers',
             'scientific', 'scripts', 'sensors', 'studio', 'tools')
SUFFIXES = {'.py', '.js', '.cjs', '.html', '.css', '.json', '.yaml'}
ROOT_FILES = ('__main__.py', 'llm_client.py', 'mcp_server.py', 'm1frame-studio.html',
              'config.yaml', 'README.md', 'AUDIT_REPAIRS.md', 'CONTROLLER.md', 'PORTABLE.md', 'REMOTE.md', 'requirements.txt', 'pyproject.toml',
              '.claude/hooks/session-start.sh', '.sentrux/rules.toml')
# The bundle seeds these with its own starting content. They are user state, not code.
USER_STATE = {'wiki', 'skills', 'runs', 'workspace', 'studies', 'memory', 'logs'}
NEVER_COPY = {'__pycache__', '.mypy_cache', '.ruff_cache', '.pytest_cache', '.venv', 'node_modules', '.env'}


def _shipped_copies(root, bundle):
    """Source files the bundle already ships a copy of (docs, Dockerfile, CI, .claude/…).

    These sat outside CODE_DIRS and ROOT_FILES, so --check never compared them and they
    drifted for weeks. Anything the bundle ships with a source counterpart is mirrored.
    """
    for path in bundle.rglob('*'):
        relative = path.relative_to(bundle)
        if (path.is_file() and relative.parts[0] not in USER_STATE
                and not NEVER_COPY & set(relative.parts) and (root / relative).is_file()):
            yield root / relative


def synchronize(check=False):
    root = Path(__file__).resolve().parents[3]
    bundle = root / 'plugins/m1frame/runtime'
    files = {root / name for name in ROOT_FILES}
    for directory in CODE_DIRS:
        files.update(path for path in (root / directory).rglob('*')
                     if path.is_file() and path.suffix in SUFFIXES
                     and '__pycache__' not in path.parts)
    files.update(_shipped_copies(root, bundle))
    differences = []
    for source in sorted(files):
        relative = source.relative_to(root)
        target = bundle / relative
        if target.exists() and target.read_bytes() == source.read_bytes():
            continue
        differences.append(relative.as_posix())
        if not check:
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)
    return differences


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    differences = synchronize(args.check)
    if args.check and differences:
        print('Bundled runtime differs: ' + ', '.join(differences))
        raise SystemExit(1)
    print(f'Runtime bundle {"verified" if args.check else "updated"}: {len(differences)} differences.')
