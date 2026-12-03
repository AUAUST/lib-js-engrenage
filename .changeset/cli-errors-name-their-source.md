---
"@auaust/engrenage": patch
---

- Name the line listing the missing module in the stale-barrel error, not the first line naming a module of that name
- Report the loaders and layers failing on one cause, an invalid config included, in one warning naming each
- Name the extensions and scripts loaders in their errors, and let a command loader take a `label` naming it
- Print a command's help when one of its layers fails, warning for that layer
- Fail on a run option given twice in one invocation with different values
