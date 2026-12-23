---
"@auaust/engrenage": minor
---

- Add linking a built library declaring no executable to `engrenage link`, which now names the executable a checkout's build lacks
- Remove! `linkedExecutables` from `@auaust/engrenage/pnpm/constants`
  Migrate: Read the executables a checkout's manifest declares instead.
