"""Shared workspace path policy for built-in and extended file tools."""
from pathlib import Path as _Path

_ROOT = _Path(__file__).resolve().parent.parent


def _safe_path(path: str) -> _Path:
    p = (_ROOT / str(path)).resolve()
    if p != _ROOT and _ROOT not in p.parents:
        raise ValueError("path escapes the m1frame workspace")
    parts = p.relative_to(_ROOT).parts
    if any(part.startswith(".") or part.lower().endswith((".pem", ".key"))
           or part.lower() in {"credentials.json", "secrets.yaml", "secrets.json"}
           or ":" in part for part in parts):
        raise ValueError("protected workspace path")
    return p


