---
"@auaust/engrenage": patch
---

- Add `readers` to the rule entries of the `agents.instructions` slot, stating when the readers of each skill, agent, section or rule it names read the rule, as if that entry's `readings` held it; sync fails when a rule whose body the project holds names one no entry registers
- Change the order of the sections `engrenage init` writes to a new `AGENTS.md`: `environment`, `auaust-libraries` and `verification` come last
