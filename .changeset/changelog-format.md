---
"@auaust/engrenage": minor
---

- Add the `@auaust/engrenage/changesets/changelog` changelog formatter, rendering one line per change ending with its short commit hash, its `Migrate:` note nested under it, with no network access or token
- Change! the `changelog` of `.changeset/config.json` to that formatter in `engrenage sync` where it names `@changesets/cli/changelog`, `@changesets/changelog-github` or nothing
  Migrate: rewrite each `CHANGELOG.md` in the GitHub format to one `- <change> (<9-character hash>)` line per summary line, dropping the linked hash, author credit and blank lines between changes, then remove `@changesets/changelog-github` from the dependencies
