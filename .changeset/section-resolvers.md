---
"@auaust/engrenage": minor
---

- Change! the `Section` type of `extensions` to state the resolver it needs, so an extension key whose section annotates `config` with a context or key engrenage does not provide fails type checking
  Migrate: Where an extension's section reads `config`, annotate it as `Omit<LoadedConfig, "forget" | "validate">`, and give a `Section<Output>` return type naming it that type as its second argument.
- Fix `declare` giving an option with an empty object or array as its default the default's own type instead of the option's
