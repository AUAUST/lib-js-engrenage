---
"@auaust/engrenage": minor
---

- Remove! from `@auaust/engrenage/options/internals` `declare`, `declareList`, `declareObject`, `declareRecord`, `declareReference`, `closedObjectSchema`, `listOptionSchema`, `describeDefault`, `renderOptionPath`, `resolveListOption`, `unset`, and the types `Declaration`, `Default`, `Description`, `InputOf`, `ListAdjustment`, `ListOption`, `ManagedListOption`, `ObjectDeclaration`, `ObjectInput`, `OptionPath` and `OutputOf`, now in `@auaust/nexus/options`
  Migrate:
  1. Add `@auaust/nexus` to your dependencies and import them from `@auaust/nexus/options`; `@auaust/engrenage/extensions` also exports the declarers but `declareReference`.
  2. Rewrite `resolveListOption(option, defaults, "a.b", reporter)` as `resolveListOption(option, defaults, { path: ["a", "b"], report })`.
- Remove! `createInputReader`, `InputLayer` and `ValueOrigin` from `@auaust/engrenage/options/internals`
  Migrate: Use `readOptions`, `OptionSource` and `OptionOrigin` of `@auaust/nexus/options`, whose shapes differ.
- Remove! every other merging and reading helper and type from `@auaust/engrenage/options/internals`, such as `mergeLayers`, `resolveDefault`, `createOptionSchema` and `WarningReporter`, none having a replacement
- Change! `createResolver` of `@auaust/engrenage/options/internals` to require `owner`, the package whose options it reads, and to take `report` instead of `reporter`
  Migrate: Pass `owner: { name, version }`, as `report` a function receiving each finding, and from `defaults` sources `{ name, kind: "default", value }` instead of `{ name, values }`.
- Change! `validate` of `@auaust/engrenage/options/internals` to take no `locate`
  Migrate: Drop its fourth argument, and name the source in `subject`.
- Remove! `agentLoaderEntry` from `@auaust/engrenage/metalbrain/constants`
  Migrate: Use `agentFillerEntry`, `agentRuleEntry` or `stopCheckEntry`, the schema of each slot it covered.
