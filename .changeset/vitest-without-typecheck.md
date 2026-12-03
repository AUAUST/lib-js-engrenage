---
"@auaust/engrenage": minor
---

- Stop adding `--typecheck` to `engrenage vitest`, `vitest:watch`, `vitest:dist` and the gate's Vitest check, leaving type errors to `engrenage typecheck`
- Warn in `engrenage typecheck` and the gate when no check types the tests environment's files
