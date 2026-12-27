---
"@auaust/engrenage": minor
---

- Add a third argument to a section's `resolve`, the reading of its option: `reading.resolve(context)` gives the option's value and `reading.entry(key)` the reading of one entry, without restating the option's path
- Change! an option's own `resolve` and `adjust` to take the shapes of `@auaust/nexus/options`, whose declarers the extension entry now exports
  Migrate:
  1. Rewrite `declaration.resolve(input, context, "a.b")` as `declaration.resolve(input, { context, path: ["a", "b"] })`.
  2. Rewrite `adjust(input, fallback, context, path)` as `adjust(input, fallback, { context, path })`, `path` listing keys.
  3. Drop a context's `reporter` held for `declareList`.
- Change! the `merge` of `declare` to take the kinds `replace`, `list` and `tree` alone
  Migrate: Instead of `object`, `record` or `reference`, declare the option with `declareObject` or `declareRecord`, which merge their members.
- Change! the origin of a value to the shape of `@auaust/nexus/options`
  Migrate: In what `config.origin` returns, read `kind` for `layer`, `"statement"` for `"input"`, and `source` for a default's `name`.
- Change the messages on invalid options to name the config file or preset setting each one, beside its whole path
- Change! the context a field contributed to a language resolves with to hold no `reporter`
  Migrate: Stop reading `reporter` in the field's declaration, and refuse an invalid value in its schema.
