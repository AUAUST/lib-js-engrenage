---
"@auaust/engrenage": patch
---

- Add `pnpm engrenage pytest`, running the Python project's pytest through uv with its arguments as given, available while an environment selects `python`; it fails naming `pnpm engrenage uv add --dev pytest` when the project's dependencies lack pytest, and when they lock pytest below 9, which ignores `pytest.toml`
- Add the `pytest` sync target, writing `pytest.toml` in each directory of a `foreign` environment selecting `python`, its `[pytest]` table from engrenage's defaults, which turn on `strict`, merged with the new `pytest` config key
- Add the `pytest` gate step for every committer, running in whole the tests of each Python directory holding a changed or removed Python file, a directory without tests passing, and failing on a pytest locked below 9; `gate --all` runs every Python directory's tests
- Add pytest's `.pytest_cache` directories to the ignored files of each Python directory
- Add the `pytest pyproject` sync check, failing while a Python directory's `pyproject.toml` holds a `[tool.pytest]` or `[tool.pytest.ini_options]` table, which the synced `pytest.toml` makes pytest ignore
