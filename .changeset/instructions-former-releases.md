---
"@auaust/engrenage": minor
---

- Remove! the moves on sync of skill directories, agent files and rule files under former names, and `formerly` from rule and skill entries
- Remove! the rewrite on sync of `@reference` markers naming the former `agents/<kind>/` and `extensions/<name>/agents/<kind>/` fragment locations, the warning on snippets at those locations, and `migrateInstructionLocations`, `listFormerReferences` and `relocateInstructionReference` from `@auaust/engrenage/future/metalbrain/instructions`
- Remove! the deletion on sync of the retired `instructions` rule's blocks, and `retiredRules` from `@auaust/engrenage/future/metalbrain/instructions/constants`
- Remove! the move on sync of `.engrenage/word-budgets.json` to `.engrenage/word-caps.json`, and `formerWordCapsFile` from `@auaust/engrenage/metalbrain/claude/constants`
