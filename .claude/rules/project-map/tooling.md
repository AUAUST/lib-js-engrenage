---
paths:
  - tooling/**
  - "*.config.ts"
  - .*.ts
  - .config/*.ts
---

# Project map: tooling

```
tooling/  Code only this repository's tools load, such as its own ESLint rules: never published.  (global roles: constants.ts *.d.ts *.config.ts .config/*.ts tsconfig.json tsconfig.*.json)
└─ eslint  Repository-specific ESLint rules.
```
