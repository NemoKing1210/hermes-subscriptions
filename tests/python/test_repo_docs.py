import pathlib
import shutil
import subprocess

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]

REQUIRED_DOCS = (
    "README.md",
    "README.ru.md",
    "LICENSE",
    "SECURITY.md",
    "CONTRIBUTING.md",
    "CODE_OF_CONDUCT.md",
    "CHANGELOG.md",
    "AGENTS.md",
    "CLAUDE.md",
    "docs/ARCHITECTURE.md",
    "docs/API.md",
    "docs/CALENDAR.md",
    "docs/I18N.md",
    "docs/DEVELOPMENT.md",
    "docs/assets/README.md",
    ".github/workflows/ci.yml",
    ".github/workflows/release.yml",
)


def test_required_docs_exist():
    for name in REQUIRED_DOCS:
        assert (ROOT / name).is_file(), name


def test_required_docs_are_tracked():
    if shutil.which("git") is None:
        pytest.skip("git is not available")
    listed = subprocess.run(
        ["git", "ls-files", "-z"], cwd=ROOT, capture_output=True, text=True, check=True
    )
    tracked = set(listed.stdout.split("\0"))
    for name in REQUIRED_DOCS:
        assert name in tracked, f"{name} is required by this test but is not tracked by git"
    assert not any(name.startswith("docs/superpowers/") for name in tracked)


def test_readme_has_install_language_links_and_security():
    text = (ROOT / "README.md").read_text(encoding="utf-8")
    assert "hermes plugins install NemoKing1210/hermes-subscriptions" in text
    assert "README.ru.md" in text
    assert "MIT" in text
    assert "SECURITY.md" in text
    assert "docs/assets/" in text
    assert "open.er-api.com" in text
    assert "hermes-subscriptions" in text
    russian = (ROOT / "README.ru.md").read_text(encoding="utf-8")
    assert "README.md" in russian
    assert "hermes plugins install NemoKing1210/hermes-subscriptions" in russian


def test_security_lists_outbound_hosts():
    text = (ROOT / "SECURITY.md").read_text(encoding="utf-8")
    for host in ("open.er-api.com", "accounts.google.com", "oauth2.googleapis.com", "www.googleapis.com"):
        assert host in text


def test_changelog_has_initial_release():
    text = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    assert "## [1.0.0]" in text


def test_calendar_doc_documents_markers_and_conflicts():
    text = (ROOT / "docs/CALENDAR.md").read_text(encoding="utf-8")
    assert "[hermes-subscriptions:v1:" in text
    assert "hermesSubscriptions" in text
    assert "conflict" in text.lower()
    assert "three-way" in text.lower()


def test_agents_rules_and_migration_notes():
    agents = (ROOT / "AGENTS.md").read_text(encoding="utf-8")
    for phrase in (
        "stdlib-only",
        "Tests first",
        "desktop/plugin.js",
        "Locales stay in lockstep",
        "Atomic writes",
        "docs/superpowers/",
    ):
        assert phrase in agents, phrase
    claude = (ROOT / "CLAUDE.md").read_text(encoding="utf-8")
    assert "AGENTS.md" in claude
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    assert "Migrating from the old plugin" in readme
    assert "workspace/subscriptions/subscriptions.json" in readme
    assert "google_token.json" in readme
