---
"@auaust/engrenage": minor
---

- Add role, namespace and domain fields to extensions: an entry of `batiment.contributes.fields` adds an option to every role or, by its `member`, every namespace or domain, typed by augmenting `Batiment.RoleFields`, `Batiment.NamespaceFields` or `Batiment.DomainFields`, validated and defaulted; a role's `complete` finishes or refuses the value and `print` states it in the `Exports` column of project maps
- Change! a default or preset role setting an option no extension declares to fail, naming the role and the option, instead of dropping it
  Migrate: Remove the option from the role preset, or contribute it as a role field.
- Change! the experimental type `StructureNode` to hold a domain's `specifier`, `exports`, `internals` and `reexport` under `contributed`, `internals` staying `undefined` where the domain leaves it to `structure.internals`; the config and `.domain.json` keep setting them
  Migrate: Read each from `node.contributed`, such as `node.contributed?.specifier` in place of `node.specifier`.
- Change! config layers setting `exports` on one domain: the highest layer's value replaces the others instead of joining them
  Migrate: List every export of the domain in the highest layer setting its `exports`.
- Change the `Exports` cells of project maps to list `index` first, then export styles and `reexport`
