---
"@auaust/engrenage": patch
---

- Fix `engrenage eslint`, `eslint:fix` and `eslint:suppress` hanging or failing on absolute paths and globs inside the project
- Fix the edit hook labelling `info` rules `warn` when the ESLint config resets them for other files
