---
"@auaust/engrenage": minor
---

- Change! `mainRole` of `future/metalbrain/runtimes/constants` to live in `future/metalbrain/instructions/constants`
  Migrate: Import it from `@auaust/engrenage/future/metalbrain/instructions/constants`.
- Remove! `metalbrain/templates/compass.md`, the text a project without `agents.compass` gets staying the same
  Migrate: Reference `@auaust/engrenage/metalbrain/sections/compass.md`, whose block holds that text.
