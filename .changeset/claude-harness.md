---
"@auaust/engrenage": minor
---

- Add `future/metalbrain/claude`, metalbrain's Claude Code harness
- Add `future/metalbrain/hooks`, the cheap core any harness's hooks share
- Add the `instructions`, `settings` and `variables` fields of an agent runtime: the instructions file it reads first, the check of its settings, and the variables of its shells, sessions and headless runs
- Fix `agents check` requiring `CLAUDE.md` and Claude's hooks of a preferred runtime other than Claude
- Change! the Claude Code exports of `future/metalbrain/runtimes` to live in `future/metalbrain/claude`
  Migrate: Import `checkThoroughness`, `findCommandFamily`, `logToolCall`, `parseToolPayload`, `recordCallStart`, `resolveClaudeAgentTranscript`, `toHookOutput`, `HookDefinition` and `HookEvent` from `@auaust/engrenage/future/metalbrain/claude`.
- Change! the `claude…` constants and `hookEvents` of `future/metalbrain/runtimes/constants` to live in `future/metalbrain/claude/constants`
  Migrate: Import them, and `fastTier`, from `@auaust/engrenage/future/metalbrain/claude/constants`.
- Change! the hook core of `future/metalbrain/runtimes` to live in `future/metalbrain/hooks`
  Migrate: Import `findModelFact`, `findPriceTier`, `isThoroughnessLevel`, `parseThoroughnessState`, `readModelFacts`, `readThoroughnessLimits`, `thoroughnessExtension`, `thoroughnessLevels` and `ModelFacts` from `@auaust/engrenage/future/metalbrain/hooks`, and the constants `mainAgent`, `statsDirectory`, `thoroughnessExtension` and `thoroughnessLevels` from `@auaust/engrenage/future/metalbrain/hooks/constants`.
- Remove! `agentShellVariables` from `future/metalbrain/runtimes/constants`
  Migrate: Read `variables.shell` of the runtime, `claudeRuntime` in `@auaust/engrenage/future/metalbrain/claude/constants` for Claude Code.
- Remove! `claudeAgentsDir` and `claudeSkillsDir` from `metalbrain/claude/constants`
  Migrate: Import them from `@auaust/engrenage/future/metalbrain/claude/constants`.
