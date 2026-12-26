---
"@auaust/engrenage": minor
---

- Change! the `@auaust/metalbrain` peer range to `^0.3.0`, whose `reviewer` agent and `reviewing` skill replace `merger` and `merging`
  Migrate:
  1. Install `@auaust/engrenage@^0.35.0` and `@auaust/metalbrain@^0.3.0` in one command.
  2. Apply what `pnpm engrenage migrations @auaust/metalbrain` prints, before syncing or committing.
