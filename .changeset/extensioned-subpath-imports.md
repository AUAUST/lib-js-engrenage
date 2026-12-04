---
"@auaust/engrenage": minor
---

- Map each generated `#` directory alias to its directory, `"#ui/*": "./admin/ui/*"`, and each file alias to its file, without `types`, `engrenage` or extensionless `default` targets, so Node and bundlers setting no custom condition resolve them
- Require `#` specifiers to name their module's file with its extension, `#ui/components/FileRouter.tsx`, through the `auaust/import-extensions` lint rule and its autofix: run `engrenage sync`, then `engrenage eslint:fix`, adding the extension by hand in modules `eslint:fix` loads itself, such as the engrenage config, and outside code, such as the `package.json` `prettier` field
- Set `allowImportingTsExtensions` and `noEmit` in the base tsconfig
