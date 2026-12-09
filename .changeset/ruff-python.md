---
"@auaust/engrenage": patch
---

- Add `pnpm engrenage ruff`, running the Python project's Ruff through uv with its arguments as given, available while an environment selects `python`; it fails naming `pnpm engrenage uv add --dev ruff` when the project's dependencies lack Ruff
- Add the `ruff` sync target, writing `ruff.toml` in each directory of a `foreign` environment selecting `python` from engrenage's defaults, which select every lint rule but those conflicting with Ruff's formatter and the copyright notice `CPY001`, merged with the new `ruff` config key
- Add the `ruff` gate step for every committer, fixing then formatting the changed Python files and failing on the diagnostics left; `gate --all` checks every Python directory without writing
- Add the ignoring of `.ruff_cache` within each `foreign` environment selecting `python`, and VS Code's formatting of Python files with Ruff's extension, which it recommends
- Add the `ruff pyproject` sync check, failing while a Python directory's `pyproject.toml` holds a `[tool.ruff]` table, which the synced `ruff.toml` makes Ruff ignore
