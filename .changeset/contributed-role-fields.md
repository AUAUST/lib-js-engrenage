---
"@auaust/engrenage": minor
---

- Add role fields to extensions: an extension's `batiment.contributes.fields` adds options to every role's contract, each a declaration typed by augmenting `Batiment.RoleFields`, validated, defaulted and readable on the resolved role
- Change! a default or preset role setting an option no extension declares to fail, naming the role and the option, instead of dropping it
  Migrate: Remove the option from the role preset, or contribute it as a role field.
