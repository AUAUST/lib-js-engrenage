---
"@auaust/engrenage": minor
---

- Add maps to `extensions`, alone or in its lists, stating what the project takes of each library, built-in ones included, by library, slot and entry name, `*` standing for the others: `{ "@auaust/toolkit": { "sync.targets": false } }`; `false` for a whole library drops its instructions too
- Add `leftOut` to the extension registry, listing the contributions to a slot the project leaves out
- Add completion of built-in extension and slot names in those maps
- Change! the names of the built-in extensions holding a future library's content to its package name
  Migrate: In `requires`, `isActive` calls and `@extension` directives, replace `project/structure` by `@auaust/batiment` and the prefix `tools/metalbrain` by `@auaust/metalbrain`.
- Remove! the built-in extension `tools/agents/claude` and its export `toolsAgentsClaude` of `@auaust/engrenage/builtins`
  Migrate: Use `@auaust/metalbrain/claude`, exported as `toolsMetalbrainClaude`, which registers the `claude` runtime.
- Change! `ConfigInput["extensions"]` to accept a map beside a list
  Migrate: In code reading or spreading `extensions` of a config input, handle a map, which is no list.
