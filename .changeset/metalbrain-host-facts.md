---
"@auaust/engrenage": minor
---

- Change the message of a hook whose program is missing to name that program alone; run `engrenage sync` to update your installed hook commands
- Change! the global `AgentRuntimes` interface to live in the `Metalbrain` namespace instead of `Engrenage`
  Migrate: Where you declare an agent runtime, augment `Metalbrain.AgentRuntimes` instead of `Engrenage.AgentRuntimes`.
- Change! `claudePermissions` to export from `metalbrain/claude/constants` instead of `future/metalbrain/runtimes/constants`
  Migrate: Import it from `@auaust/engrenage/metalbrain/claude/constants`.
