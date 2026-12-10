---
"@auaust/engrenage": minor
---

- Add the `services` role, read from `services` directories: modules each exporting one instance that keeps state for its runtime's lifetime
- Add the `stateful` role option, letting a role's modules keep state across calls of their exports
- Change! lint to report a module writing its module-level state once its exports are invoked, memo caches included, in every role but a `stateful` one; state a module builds while it evaluates still passes
  Migrate:
  1. Move each module-level instance keeping state across calls into a `services/` directory, updating its imports.
  2. Hold each module-level memo cache through a helper such as `memoize` or `cache` from `@auaust/toolkit/function`, or move it into `services/`.
- Change! lint to charge a call mutating a built-in `Array`, `Map`, `Set`, `WeakMap` or `WeakSet` in place as a write of the state holding it
  Migrate: Move each such call on a value its caller passes out of `pure` and `printing` roles.
- Change the `testsetup` role to be `stateful`, so its hooks share state across the tests they run around
