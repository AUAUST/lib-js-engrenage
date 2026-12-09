---
"@auaust/engrenage": patch
---

- Add `pnpm engrenage ty`, running the Python project's ty through uv with its arguments as given, available while an environment selects `python`; it fails naming `pnpm engrenage uv add --dev ty` when the project's dependencies lack ty
- Add the `ty` sync target, writing `ty.toml` in each directory of a `foreign` environment selecting `python` from engrenage's defaults, which set every rule to `error`, merged with the new `ty` config key
- Add the `ty` gate step for every committer, type-checking in whole each Python directory holding a changed or removed Python file; `gate --all` checks every Python directory
- Add VS Code's recommendation of ty's extension, with Pylance's type checking off
- Add the `ty pyproject` sync check, failing while a Python directory's `pyproject.toml` holds a `[tool.ty]` table, which the synced `ty.toml` makes ty ignore
