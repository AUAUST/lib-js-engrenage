---
"@auaust/engrenage": minor
---

- Add `github.owners`, the GitHub users and organizations whose repositories agents may write to, the current repository's owner when unset
- Add `agents.codeFiles`, the globs of files the rules on code load for
- Change the files the `debt` rule loads for to those of the languages the project uses
- Change! the `model`, `tools` and `disallowedTools` of a contributed agent entry to sit under `runtimes.claude`
  Migrate: in each agent entry your packages or extensions contribute, move `model`, `tools` and `disallowedTools` into `runtimes: { claude: { … } }`.
- Change! the `SubagentCacheTtl` type to be exported by `future/metalbrain/claude`
  Migrate: import `SubagentCacheTtl` from `@auaust/engrenage/future/metalbrain/claude` instead of `future/metalbrain/runtimes`.
- Change! `subagentCacheTtls` and `defaultSubagentCacheTtl` from `future/metalbrain/runtimes/constants` to `future/metalbrain/claude/constants`
  Migrate: import them from there.
- Change! `ResolvedAgents` of `future/metalbrain/runtimes` to leave out `subagentCacheTtl`
  Migrate: read it from the `agents` section of the loaded config.
