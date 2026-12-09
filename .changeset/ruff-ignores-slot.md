---
"@auaust/engrenage": patch
---

- Add the `ruff.ignores` slot, through which an extension has each synced `ruff.toml` ignore Ruff rules on the files its tool's convention governs, under `[lint.per-file-ignores]` beneath the `ruff` config key
- Add the `PerFileIgnoreEntry` and `IgnoredFilesResolver` types to `@auaust/engrenage/extensions`
- Change the synced `ruff.toml` to ignore `S101`, `PLR2004`, `INP001` and the missing-docstring rules `D100` to `D107` on the test modules pytest collects, from its `python_files` option, and on `conftest.py`, so pytest tests pass Ruff's defaults
