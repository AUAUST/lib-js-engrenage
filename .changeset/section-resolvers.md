---
"@auaust/engrenage": minor
---

- Change! the `Section` type of `extensions` to state the resolver it needs, so an extension key whose section annotates `config` with a context or key engrenage does not provide fails type checking
  Migrate: Where an extension's section reads `config`, annotate it as `ConfigResolver`, and give a `Section<Output>` return type that type as its second argument.
- Change the `ExtensionSections` type of `extensions` to accept any type, giving an empty record for one owning no config key
- Add the `ConfigResolver` type to `extensions`, the config an extension's section receives
- Fix `declare` giving an option with an empty object or array as its default the default's own type instead of the option's
