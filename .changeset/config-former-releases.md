---
"@auaust/engrenage": minor
---

- Remove! the `renamed` and `removed` options of `declareObject` from `@auaust/engrenage/extensions`
- Remove the config errors naming the replacement of a renamed or removed key, such as `agents.budgets`, `github.protocol` or `presets`: such a key fails as an unknown key
- Remove the config error naming the removal of Codex support for `codex` in `agents.preferred` and `agents.codexHooks`
