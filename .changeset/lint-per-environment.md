---
"@auaust/engrenage": patch
---

- Change `engrenage eslint`, `eslint:fix`, `eslint:suppress` and the gate to lint each environment's files in an ESLint process of its own, one after another, so peak memory is that of the largest environment
- Change `engrenage eslint` to run from the project root, resolving its paths from the directory it is invoked in
