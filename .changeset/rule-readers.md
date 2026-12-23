---
"@auaust/engrenage": minor
---

- Add `readers` to the rule entries of the `agents.instructions` slot, stating when the readers of each skill, agent, section or rule it names read the rule, as if that entry's `readings` held it
- Change `engrenage sync` to fail when a rule whose body the project holds names a reader no entry registers
- Change! `false` on `@auaust/batiment` or `@auaust/metalbrain` in `extensions` to drop its instructions too: the `structure` rule of the first; the `changesets`, `typescript`, `code-style` and `prefer-toolkit` rules and the `environment`, `auaust-libraries` and `verification` sections of the second
  Migrate: To keep them, replace that `false` by a map setting each slot to leave out to `false`.
- Change the order of the sections `engrenage init` writes to a new `AGENTS.md`: `environment`, `auaust-libraries` and `verification` come last
