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
    ".github/workflows/pages.yml",
)


def test_required_docs_exist():
    for name in REQUIRED_DOCS:
        assert (ROOT / name).is_file(), name


def test_required_docs_are_tracked():
    if shutil.which("git") is None:
        pytest.skip("git is not available")
    listed = subprocess.run(["git", "ls-files", "-z"], cwd=ROOT, capture_output=True, text=True, check=True)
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


def test_readmes_display_plugin_icon():
    icon = "docs/assets/plugin-icon.png"
    for readme in ("README.md", "README.ru.md"):
        assert f'src="{icon}"' in (ROOT / readme).read_text(encoding="utf-8"), readme
    assert (ROOT / icon).read_bytes().startswith(b"\x89PNG\r\n\x1a\n")


def test_changelog_has_initial_release():
    text = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    assert "## [1.0.0]" in text


def test_calendar_doc_documents_markers_and_conflicts():
    text = (ROOT / "docs/CALENDAR.md").read_text(encoding="utf-8")
    assert "[hermes-subscriptions:v1:" in text
    assert "hermesSubscriptions" in text
    assert "conflict" in text.lower()
    assert "three-way" in text.lower()


def test_agents_rules_and_readme_references():
    agents = (ROOT / "AGENTS.md").read_text(encoding="utf-8")
    for phrase in (
        "stdlib-only",
        "Tests first",
        "desktop/plugin.js",
        "Locales stay in lockstep",
        "Atomic writes",
        "docs/superpowers/",
        "Every change bumps the version",
        "PATCH for fixes",
    ):
        assert phrase in agents, phrase
    claude = (ROOT / "CLAUDE.md").read_text(encoding="utf-8")
    assert "AGENTS.md" in claude
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    assert "Google Calendar" in readme
    assert "google_token.json" in readme


def test_workflows_contain_required_commands_and_parse():
    ci = (ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8")
    release = (ROOT / ".github/workflows/release.yml").read_text(encoding="utf-8")
    for needle in (
        "actions/checkout@v4",
        "actions/setup-python@v5",
        "3.11",
        "3.12",
        "actions/setup-node@v4",
        '"20"',
        'pip install -e ".[dev]"',
        "ruff check .",
        "ruff format --check .",
        "python -m pytest -q",
        "npm ci",
        "npm run build:check",
        "npm test",
        "npm run lint",
        "npm run format:check",
        "npm run i18n:check",
    ):
        assert needle in ci, needle
    for needle in (
        'tags: ["v*"]',
        'pip install -e ".[dev]"',
        "npm ci",
        "python -m pytest -q",
        "npm run build:check",
        "npm test",
        "npm run lint",
        "npm run format:check",
        "npm run i18n:check",
        "SHA256SUMS",
        "hermes-subscriptions-v",
        "zip",
    ):
        assert needle in release, needle
    import yaml

    assert isinstance(yaml.safe_load(ci), dict)
    assert isinstance(yaml.safe_load(release), dict)


def test_pages_workflow_deploys_static_preview():
    pages = (ROOT / ".github/workflows/pages.yml").read_text(encoding="utf-8")
    for needle in (
        "actions/configure-pages@v5",
        "actions/upload-pages-artifact@v3",
        "actions/deploy-pages@v4",
        "npm run preview:build",
        "dist/preview",
        "pages: write",
        "id-token: write",
        "branches: [main]",
    ):
        assert needle in pages, needle
    import yaml

    assert isinstance(yaml.safe_load(pages), dict)
    import json

    package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    assert package["scripts"]["preview"] == "hermes-preview dev"
    assert package["scripts"]["preview:open"] == "hermes-preview dev --open"
    assert package["scripts"]["preview:build"] == "hermes-preview build"
    assert "@nemoking/hermes-plugin-preview" in package["devDependencies"]
    assert "@vscode/codicons" not in package["devDependencies"]
    preview = (ROOT / "preview/preview.js").read_text(encoding="utf-8")
    assert "definePreview" in preview
    static_backend = (ROOT / "preview/static-backend.js").read_text(encoding="utf-8")
    assert "defineStaticBackend" in static_backend
    assert (ROOT / "preview/backend.py").is_file()
    for copied in (
        "preview/sdk.js",
        "preview/shell.js",
        "preview/shell.css",
        "preview/styles.css",
        "preview/state.js",
        "preview/lib/preferences.js",
        "preview/main.js",
        "preview/api.py",
        "preview/static-api.js",
        "preview/index.html",
        "scripts/preview.mjs",
        "scripts/build-preview.mjs",
    ):
        assert not (ROOT / copied).exists(), f"{copied} should be provided by the preview framework"


def test_github_templates_and_dependabot_exist():
    for name in (
        ".github/ISSUE_TEMPLATE/bug_report.yml",
        ".github/ISSUE_TEMPLATE/feature_request.yml",
        ".github/ISSUE_TEMPLATE/config.yml",
        ".github/PULL_REQUEST_TEMPLATE.md",
        ".github/dependabot.yml",
    ):
        assert (ROOT / name).is_file(), name
    import yaml

    for name in (".github/ISSUE_TEMPLATE/bug_report.yml", ".github/ISSUE_TEMPLATE/feature_request.yml"):
        parsed = yaml.safe_load((ROOT / name).read_text(encoding="utf-8"))
        assert isinstance(parsed, dict)
        assert "name" in parsed and "description" in parsed
    dependabot = yaml.safe_load((ROOT / ".github/dependabot.yml").read_text(encoding="utf-8"))
    ecosystems = {item["package-ecosystem"] for item in dependabot["updates"]}
    assert {"github-actions", "npm"}.issubset(ecosystems)
    pr = (ROOT / ".github/PULL_REQUEST_TEMPLATE.md").read_text(encoding="utf-8")
    assert "npm run build:check" in pr or "build" in pr.lower()
    assert "i18n" in pr


def test_justfile_has_contributor_targets():
    text = (ROOT / "Justfile").read_text(encoding="utf-8")
    for target in (
        "setup",
        "build",
        "build-check",
        "test-py",
        "test-js",
        "test",
        "lint",
        "fmt",
        "i18n",
        "ci",
    ):
        assert f"{target}:" in text, target


def test_no_legacy_plugin_references():
    import re

    root = ROOT
    forbidden = re.compile(
        r"legacy|old plugin|old personal|hermes_sub\b|subs\.sh|google-workspace|"
        r"workspace/subscriptions|LegacyDialog|legacyPreview|legacyImport|migrate\.py",
        re.IGNORECASE,
    )
    skip_dirs = {
        ".git",
        "node_modules",
        "__pycache__",
        ".pytest_cache",
        ".ruff_cache",
        ".superpowers",
        ".preview-data",
        "dist",
    }
    offenders = []
    for path in root.rglob("*"):
        if not path.is_file():
            continue
        rel = path.relative_to(root).as_posix()
        if any(part in skip_dirs for part in path.relative_to(root).parts):
            continue
        if rel.startswith(("docs/superpowers/", "preview/.build/")):
            continue
        if rel == "tests/python/test_repo_docs.py":
            continue
        if path.suffix.lower() in {".pyc", ".pyo", ".png", ".jpg", ".zip"}:
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError):
            continue
        if forbidden.search(text):
            offenders.append(rel)
    assert offenders == []
