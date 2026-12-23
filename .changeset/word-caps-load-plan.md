---
"@auaust/engrenage": minor
---

- Change! word caps to count only the words your project writes, in every text a role always reads, preloaded skills, linked documents and path rules included, so shared text that grows no longer fails `engrenage sync`
  Migrate:
  1. Once this release's other notes are applied, delete `.config/metalbrain/word-caps.json`.
  2. Run `pnpm engrenage sync`, which records each cap anew.
