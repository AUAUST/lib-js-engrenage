---
"@auaust/engrenage": minor
---

- Add! the `factories` role, read from `factories` directories: effectful instance factories, each call returning a new instance whose methods share state, implementing an `apis/` interface
  Migrate: Move each `create…` function in `operations/` returning an instance whose methods share state into `factories/` when lint ranks it above `confined`, otherwise into `utils/`, updating its imports.
