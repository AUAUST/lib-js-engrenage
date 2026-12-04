---
"@auaust/engrenage": minor
---

- Generate a type-only barrel in each `types`, `ports` and `apis` role directory, `src/types/index.ts` included, importable through its exact `#` subpath import, `#tools/typescript/types` or `#types`
- Re-export a role's subdirectory barrels from its barrel as a namespace only when the role declares `categories`, otherwise flat, `export type` in a type-only role
- Fill a `@barrel <role>` block with one re-export of the role's own barrel when its directory holds one
- Rewrite an import of a module in a type-only role's directory or its subdirectories to that role's barrel, outside the directory, through the `auaust/import-type-barrels` lint rule and its autofix, so `import-x/no-duplicates` merges them: run `engrenage sync`, then `engrenage eslint:fix`
