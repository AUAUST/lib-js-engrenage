---
"@auaust/engrenage": minor
---

- Change! the `@auaust/extendo` engrenage runs on to `^0.2.0`, which fails a script or contributed command whose options share a short flag or a key, whose `conflicts` names an unknown option, whose names or flags no argument could match, or whose required argument follows an optional or variadic one
  Migrate: update `@auaust/extendo` to `^0.2.0` where your project depends on it, and apply the notes `pnpm engrenage migrations @auaust/extendo --from 0.0.1` prints.
- Fix Python tools reporting uv as not installed when the directory they run in is missing
