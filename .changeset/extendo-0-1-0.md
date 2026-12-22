---
"@auaust/engrenage": minor
---

- Change! the `@auaust/extendo` engrenage runs on to `^0.1.0`, which fails a script or contributed command whose options share a short flag or a key, or whose `conflicts` names an unknown option
  Migrate: update `@auaust/extendo` to `^0.1.0` where your project depends on it, and apply the notes `pnpm engrenage migrations @auaust/extendo --from 0.0.1` prints.
