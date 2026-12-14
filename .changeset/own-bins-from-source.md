---
"@auaust/engrenage": minor
---

- Change! sync to point a package's `bin` at each command's source executable, its built file to `publishConfig.bin`, and add a `link:.` self-dependency, so the package's own bins run from source in its repository
  Migrate: run `pnpm install` after `engrenage sync` to lock the self-dependency.
- Change `engrenage link` to point a consumer's executables at the checkout's `publishConfig.bin` when it has one
