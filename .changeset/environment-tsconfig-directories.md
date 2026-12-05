---
"@auaust/engrenage": minor
---

- Write each environment's tsconfig as `tsconfig.json` in its first directory, and the tests dist variant as `tsconfig.dist.json` beside it, instead of a root `tsconfig.<environment>.json` with stubs
- Move a project from root environment tsconfigs and stubs to the new layout on sync
- Set `rootDir` to the scope root in environment tsconfigs below it
- Write `include` and `exclude` globs relative to the environment tsconfig, so globs set in `tsconfig.include` or `tsconfig.exclude` options follow its new directory
