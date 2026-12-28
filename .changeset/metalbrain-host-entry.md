---
"@auaust/engrenage": minor
---

- Change! engrenage to need, in a project declaring `@auaust/metalbrain`, its release 0.6.1 or any later one exporting `@auaust/metalbrain/hosting/v1`: beside one without that entry, commands stop on a message naming the package to update
  Migrate: Install `@auaust/metalbrain` 0.6.1 or later with this release of `@auaust/engrenage`, in one command, then run `pnpm engrenage sync`.
- Remove! the `agents.rules` slot
  Migrate:
  1. Move each rule generator to a package, exporting from `./agents/rules` a default `{ version: "1.0", entries: [{ name, load }] }`.
  2. Export at least one instruction from its `./agents`.
  3. List it in `extensions`.
- Remove! the `agents.fillers` slot
  Migrate: State the filled text as a slot of the instruction definition whose Markdown holds it, as `defineInstruction` of `@auaust/metalbrain/instructions` types it.
- Change! the sync targets `citations`, `fragment-files`, `readings`, `records`, `table-cells` and `word-caps` to one target, `agent-files`
  Migrate: Name `agent-files` where a script passes one of them to `engrenage sync`.
- Remove! `createClaudeSettingsStep` from `@auaust/engrenage/metalbrain/claude`
  Migrate: Run `pnpm engrenage init`, which asks for the settings as part of the agent setup.
- Change! `defineMetalbrainConfig` to state `localFiles` and `foreignDirectives` itself, refusing them as options
  Migrate: Move the patterns of `localFiles` to `git.local.files` in the engrenage config, and drop `foreignDirectives`.
- Add the export `@auaust/engrenage/agents/rules`, listing the project map as a rule metalbrain generates
- Change `engrenage init` to offer the agent setup parts metalbrain names, each asked for once
- Fix every command stopping on a listed package whose agent instructions are too new for the installed `@auaust/metalbrain`: they are left out with a warning naming the package to update, and what they installed stays
