"""Stdlib-only backend package for the hermes-subscriptions plugin."""

from __future__ import annotations

import hashlib
from pathlib import Path


def _compute_source_stamp() -> str:
    digest = hashlib.sha256()
    root = Path(__file__).resolve().parent
    for path in sorted(root.rglob("*.py"), key=lambda item: item.relative_to(root).as_posix()):
        digest.update(path.relative_to(root).as_posix().encode("utf-8"))
        digest.update(b"\0")
        digest.update(path.read_bytes())
    return digest.hexdigest()


SOURCE_STAMP = _compute_source_stamp()
