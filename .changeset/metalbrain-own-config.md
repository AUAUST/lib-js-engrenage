---
"@auaust/engrenage": minor
---

- Add `future/metalbrain/config`, defining and loading `.config/metalbrain.ts`, its `host` key taking the answers only a host can give and every other one a value or a function computing it, which no command or hook reads yet
- Remove! `defaultLabelColor` from `github/constants`
  Migrate: read a label's color from the loaded config, which fills it in.
