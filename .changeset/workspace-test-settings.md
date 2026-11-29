---
"@auaust/engrenage": patch
---

- Run workspace tests with the root `defineVitestConfig` options, except `setupFiles`
- Run workspace tests with the Vite config of the workspace's own `vite.config.ts`, plugins included
- Stop applying a workspace `vite.config.ts`'s `test` option in root test runs
