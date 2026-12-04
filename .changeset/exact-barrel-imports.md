---
"@auaust/engrenage": minor
---

- Generate an exact `#` subpath import for each domain index and each role barrel the `index` role option generates, `"#tools/typescript": "./src/tools/typescript/index.ts"`, beside the pattern imports
- Rewrite a `#…/index.ts` specifier that has an exact subpath import to that import, `#tools/typescript`, through the `auaust/import-extensions` lint rule and its autofix: run `engrenage sync`, then `engrenage eslint:fix`
- Resolve `#` specifiers through exact subpath imports before patterns, as Node does
