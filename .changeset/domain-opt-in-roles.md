---
"@auaust/engrenage": minor
---

- Add `roles.enable` to domains, in the config and in `.domain.json`: the opt-in roles it names apply to the domain's root files and its whole subtree
- Add `[enables: …]` to the project map and `batiment map`, marking each member enabling opt-in roles
- Remove! role declarations from a namespace's `roles.enable`, which takes role names only
  Migrate: Move each role declared in a namespace's `roles.enable` to its environment's `roles` with `optIn: true`, and list its name in `enable`.
