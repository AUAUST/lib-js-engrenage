---
"@auaust/engrenage": minor
---

- Change! each environment's tsconfig to `tsconfig.json` in its first directory, and the tests dist variant to `tsconfig.dist.json` beside it, instead of a root `tsconfig.<environment>.json` with stubs
- Add the move of a project from root environment tsconfigs and stubs to the new layout on sync
- Change `rootDir` in environment tsconfigs below the scope root to the scope root
- Change `include` and `exclude` globs to be relative to the environment tsconfig, so globs set in `tsconfig.include` or `tsconfig.exclude` options follow its new directory
