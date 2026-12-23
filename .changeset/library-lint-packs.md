---
"@auaust/engrenage": minor
---

- Add lint packs of listed packages: a package in `extensions` whose `./eslint` path exports an ESLint plugin has its `recommended` and `preferences` packs run in every scope, any other pack once chosen by name, as `{ "@auaust/toolkit": { "eslint.packs": { strict: true } } }`
- Add the slot `eslint.packs`, through which an extension object contributes a plugin's packs, or a function building the plugin from each scope's config, whose packs may set rules to `info`, and states by rule the files it runs on
- Add types for the rules of listed packages in lint configs, declared by `engrenage sync` in `.config/eslint.d.ts`
- Add `loadedNames` to list slot declarations, and `chooseNames` to the extension registry, for slots whose entry names are known only once loaded
- Change! `key` of a slot's `packages` to be optional: without it, the slot takes one entry loading the package's module
  Migrate: In code reading `packages` of slot declarations, handle a missing `key`.
