---
"@auaust/engrenage": minor
---

- Generate an exact `#` subpath import without extension for each file whose name a file role fixes below a namespace's top-level directories, such as `constants.ts`, `extension.ts`, `executable.ts`, `program.ts` or a `define<Domain>Config.ts` definer: `"#tools/typescript/constants": "./src/tools/typescript/constants.ts"`
- Rewrite a specifier naming such a file with its extension, `#tools/typescript/constants.ts`, to its exact subpath import through the `auaust/import-extensions` lint rule and its autofix: run `engrenage sync`, then `engrenage eslint:fix`
