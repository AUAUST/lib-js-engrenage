---
"@auaust/engrenage": minor
---

- Add `future/metalbrain/workspace`, the `Workspace` type stating the root, files, state directory and agents metalbrain works in, and `metalbrainStateDirectory` in `future/metalbrain/workspace/constants`
- Change! the `Agent` type to export from `future/metalbrain/workspace` instead of `future/metalbrain/runtimes`
  Migrate: Import `Agent` from `@auaust/engrenage/future/metalbrain/workspace`.
