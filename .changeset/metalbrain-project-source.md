---
"@auaust/engrenage": minor
---

- Add `ProjectSource`, `createAgentCommitLister`, `createBriefHost`, `createCitationPolicy`, `createReferenceContext`, `hintInstructions`, `isProjectFile`, `listGeneratedRules`, `loadFragmentRenderer`, `loadInstructionInputs`, `loadInstructionRegistry`, `loadLoadPlans`, `loadMetalbrainFacts`, `loadIssueCheckouts`, `loadPlanningHost`, `loadWorkspace`, `locateInstruction` and `resolveRecordWriteOptions` to `future/metalbrain/commands`, answering metalbrain's planning, references, checkouts, citations, record options, instruction hints and origins, facts, registry, fragment rendering and load plans from what a config states of a project
- Add `SourceProvider`, `SourceAgents`, `checkProjectAgents`, `createClaudeHost` and `createCommandHost` to `future/metalbrain/commands`, answering metalbrain's commands and hooks in the projects a provider finds
- Add `HookGuards` to `future/metalbrain/claude`, the guards a host gives metalbrain's hooks
- Add `HostFunctions` to `future/metalbrain/config`, the answers only a host can give
- Change! `createMetalbrainFacts` and `createFragmentSources` of `future/metalbrain/facts` to take the active features' names and the packages' roots apart, the `FragmentExtension` type going
  Migrate: pass `features`, the names, and `packages`, the root URLs, in place of `extensions`; give `createMetalbrainFacts` the `codeFiles` and `owners` it also requires.
- Change the repository of a linked checkout, or of one an agent is dispatched to, to the one its `origin` names, without reading its `package.json`
- Change the planning sheet to name `engrenage sync` as its generator
- Change! the Compass and planning sheet directives to metalbrain's own, `compassFiller` and `missingCompass` leaving `metalbrain/constants`
  Migrate: remove any `extensions` choice on `agents.fillers` naming `compass` or `planning-sheet`, which now fails.
- Change the `agents check` finding on disabled hook synchronization to name `agents.claudeSettings`
- Change! `pnpmRunVariables` from `pnpm/constants` to `future/metalbrain/runtimes/constants`
  Migrate: import it from there.
- Change! `hookRoots` from `metalbrain/constants` to `future/metalbrain/commands/constants`
  Migrate: import it from there.
