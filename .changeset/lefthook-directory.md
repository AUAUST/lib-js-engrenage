---
"@auaust/engrenage": minor
---

- Change `engrenage init` to create `.config/lefthook.yml`; a `lefthook.yml` at the root stays accepted, `git mv lefthook.yml .config/lefthook.yml` moving it if you wish
- Change! sync to fail on a project holding both `lefthook.yml` and `.config/lefthook.yml`, naming them, instead of ignoring the one in `.config/`
  Migrate: delete the file you do not use, lefthook reading the one at the root while both exist
- Fix a project keeping `.config/lefthook.yml` never having its gate commands synced, and being offered a second file by `engrenage init`
