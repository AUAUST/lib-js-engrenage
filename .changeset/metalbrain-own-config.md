---
"@auaust/engrenage": minor
---

- Add `future/metalbrain/config`, defining and loading `.config/metalbrain.ts`, which no command or hook reads yet
- Remove! `defaultLabelColor` from `github/constants`
  Migrate: read a label's color from the loaded config, which fills it in.
