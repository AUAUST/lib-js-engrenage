---
"@auaust/engrenage": minor
---

- Split `structure.effects.fallback` into `{ project, packages }`: `project` ranks unresolved imports and globals the project declares or nothing declares, `packages` ranks external modules nothing ranks; a single level no longer validates
