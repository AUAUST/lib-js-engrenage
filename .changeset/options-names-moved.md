---
"@auaust/engrenage": minor
---

- Remove! from `@auaust/engrenage/options/internals` the option declarers, their types and the merging and reading helpers behind them, `declare`, `declareObject` and `ListOption` among them
  Migrate: Import those that remain from `@auaust/nexus/options`, adding `@auaust/nexus` to your dependencies; `@auaust/engrenage/extensions` also exports the declarers.
- Remove! `agentLoaderEntry` from `@auaust/engrenage/metalbrain/constants`
  Migrate: Use `agentFillerEntry`, `agentRuleEntry` or `stopCheckEntry`, the schema of each slot it covered.
