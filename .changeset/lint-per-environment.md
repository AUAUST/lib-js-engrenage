---
"@auaust/engrenage": patch
---

- Lint each environment's files in an ESLint process of its own, one after another, in `engrenage eslint`, `eslint:fix`, `eslint:suppress` and the gate, so peak memory is that of the largest environment
- Run `engrenage eslint` from the project root, resolving its paths from the directory it is invoked in
