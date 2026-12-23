---
"@auaust/engrenage": minor
---

- Change! the `auaust/` prefix of lint rules to their owner's: `batiment/` for the `structure` category but `debt-markers`, `metalbrain/` for `debt-markers`, `engrenage/` for every other rule, contributed conventions included
  Migrate:
  1. In sources, lint configs, role `rules` and suppressions files, replace `auaust/` in rule names, never `@auaust/`, by the first match below.
  2. `debt-markers`: `metalbrain/`.
  3. `import-*`, `role-*`, `domain-content`, `index-declarations`, `module-state`, `no-misplaced-tests`, `readonly-constants`, `type-only-roles`: `batiment/`.
  4. Others: `engrenage/`.
- Change! the names of the config objects engrenage builds and its `info-rules` settings key from `auaust/` to `engrenage/`
  Migrate: In lint configs reading them, replace `auaust/` by `engrenage/`.
- Remove! the `AuaustRules` type of `@auaust/engrenage/eslint`
  Migrate: Use `EngrenageRules`, `BatimentRules` or `MetalbrainRules`, by the prefix of the rules you name.
- Change `engrenage sync` to rename the lint rules it wrote to `.vscode/settings.json` under `auaust/`, keeping their severities
