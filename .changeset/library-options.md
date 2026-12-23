---
"@auaust/engrenage": minor
---

- Change! the `ResolvedAgents` type of `future/metalbrain/runtimes` to hold metalbrain's options alone, without `claudeSettings` and `gate`
  Migrate: Where you read `claudeSettings` or `gate` from a `ResolvedAgents`, type it as `ProjectAgents` from `@auaust/engrenage/metalbrain`.
- Add the `ProjectAgents` type to `metalbrain`, the whole resolved `agents` config
