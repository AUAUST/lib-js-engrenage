---
"@auaust/engrenage": minor
---

- Add `engrenage metalbrain:rename`, renaming the imports and references of what `@auaust/metalbrain` holds from their names in engrenage, in a project declaring that package; sync's refusal of old references names it
- Deprecate! engrenage's copy of metalbrain, its `future/metalbrain` entries and texts, for `@auaust/metalbrain`
  Migrate:
  1. After this release's other notes, once npm holds `@auaust/metalbrain`, install it.
  2. Default-export `defineMetalbrainConfig.at(import.meta.url)()` of `@auaust/engrenage/metalbrain` from `.config/metalbrain.ts`.
  3. Run `pnpm engrenage sync`, moving there each option it names.
  4. Run `pnpm engrenage metalbrain:rename`, then `pnpm engrenage sync`.
  5. Run `pnpm engrenage gate --worktree`, then commit.
