---
"@auaust/engrenage": minor
---

- Change! each environment's tsconfig to `tsconfig.json` in its first directory, and the tests dist variant to `tsconfig.dist.json` beside it, instead of a root `tsconfig.<environment>.json` with stubs
  Migrate: delete each root `tsconfig.<environment>.json`, each stub the `tsconfig#stubs` key of `.engrenage/sync.json` lists that sync no longer writes, and that key
- Change `rootDir` in environment tsconfigs below the scope root to the scope root
- Change `include` and `exclude` globs to be relative to the environment tsconfig, so globs set in `tsconfig.include` or `tsconfig.exclude` options follow its new directory
