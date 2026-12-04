---
"@auaust/engrenage": minor
---

- Generate a type-only barrel in each `types`, `ports` and `apis` role directory, `src/types/index.ts` included, importable through its exact `#` subpath import, `#tools/typescript/types` or `#types`
- Re-export a type-only role's subdirectory barrels as `export type * as <name>`
- Rewrite an import of a module sitting directly in a type-only role's directory to that role's barrel, outside the directory, through the `auaust/import-type-barrels` lint rule and its autofix, so `import-x/no-duplicates` merges them: run `engrenage sync`, then `engrenage eslint:fix`
