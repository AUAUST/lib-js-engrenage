---
"@auaust/engrenage": minor
---

- Change! `agents.instructions` to refuse a bare list of instructions where `@auaust/metalbrain` is not installed
  Migrate: In each extension stating a bare list, state `{ version: "2.0", entries }` instead, its entries written with `defineInstruction` of `@auaust/metalbrain/instructions`.
