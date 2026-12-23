---
"@auaust/engrenage": minor
---

- Add `future/metalbrain/workspace`, the `Workspace` type stating the root, files, state directory and agents metalbrain works in
- Change! the `Agent` type to export from `future/metalbrain/workspace` instead of `future/metalbrain/runtimes`
  Migrate: Import `Agent` from `@auaust/engrenage/future/metalbrain/workspace`.
- Change! `metalbrainStateDirectory` to export from `future/metalbrain/workspace/constants` instead of `future/metalbrain/instructions/constants`
  Migrate: Import it from `@auaust/engrenage/future/metalbrain/workspace/constants`.
