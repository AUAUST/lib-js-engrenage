---
"@auaust/engrenage": minor
---

- Change `engrenage init` to set up a library that builds and passes `gate --all` unedited: it writes `src/entry.ts` instead of `src/index.ts`, a first test, `@types/node`, the `description`, `sideEffects`, `exports` and `repository` fields, the last from the `origin` remote, and formats every file it writes
- Change `engrenage init` to write `.changeset/config.json` itself, without a terminal, instead of running `changeset init`
- Change `engrenage init` to license every package `UNLICENSED`, public ones included
- Remove! `publicLicense` from `@auaust/engrenage/package/constants`
  Migrate: Write the license name instead.
- Add a `range` option to `addDevDependency` of init step contexts
- Fix the gate failing before a repository's first commit
- Fix a first sync formatting files that the `.prettierignore` it writes ignores
