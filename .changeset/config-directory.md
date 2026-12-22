---
"@auaust/engrenage": minor
---

- Add `.config/engrenage.ts` as the config `engrenage init` creates, type-checked and linted with the tooling environment, whose `files` now default to `.config/*.ts` too; `engrenage.config.ts` stays accepted
- Change! a project holding its config both at its root and in `.config/` to fail, naming the files, instead of ignoring the one in `.config/`
  Migrate: delete the config you do not use
- Change! `engrenageConfigFile` and `files.engrenageConfig` of `@auaust/engrenage/constants` to `.config/engrenage.ts`, the path `init` creates, instead of a stem without extension
  Migrate: replace uses of the stem with the path of your config file
- Change type-aware lint rules to cover the tooling environment too, root config files included, each needing a tsconfig that includes it
- Fix a config read while it is refreshed being cached with its former content, and bound the configs kept in memory
- Fix the lint commands reading a `.config/eslint.config.*` ESLint itself ignores
- Fix a config held as `.config/engrenage.config.*` taking `.config/` as the project root when loaded from that directory
