---
"@auaust/engrenage": minor
---

- Add `future/metalbrain/config`, defining and loading `.config/metalbrain.ts`, its `host` key taking the answers only a host can give and every other one a value or a function computing it
- Add `extensions` to `.config/metalbrain.ts`, listing the packages contributing instructions through their `./agents` export and what the project takes of each
- Add `shipsOthers` to a package's `./agents` export: `true` lets it ship texts it does not register, as another package's, none of which is offered, its shared files included; `FragmentSources.unchecked` of `future/metalbrain/facts` holds the roots of such packages
- Add `@auaust/engrenage/agents`, stating engrenage's own instructions for a `.config/metalbrain.ts` listing `@auaust/engrenage`
- Change the errors on a listed package or an `extensions` choice to state the fix and each entry named in a slot getting none
- Change `metalbrain` commands and hooks to run on `.config/metalbrain.ts` where one is found, up to the Git root, and on the engrenage config elsewhere
- Change `metalbrain` errors to name an option to set where the config in use states it
- Change the `metalbrain` command, hooks included, to run the program of `@auaust/metalbrain` in a project whose `package.json` declares it, failing when it is not installed
- Change `engrenage sync`, `gate`, `init`, the lint pack and Git hooks to run `@auaust/metalbrain` in a project whose `package.json` declares it; sync and the gate fail, naming the fix, when it is not installed, `.config/metalbrain.ts` is missing, the engrenage config holds an option of metalbrain's, or a `@reference` names `@auaust/engrenage` for a text metalbrain ships
- Change `defineMetalbrainConfig` to refuse an extension stated inline in the engrenage config with agent instructions, which metalbrain takes from packages alone
- Change the `engrenage init` question on `.claude/settings.json` to name the file it creates, no longer the hooks' matchers
- Add `metalbrain` to `constants`, the name of the package `@auaust/metalbrain`
- Add `createConfigProvider` to `future/metalbrain/commands`, finding the projects metalbrain's own config states
- Add `metalbrain sync`, writing the agent files the project's config calls for, `--check` failing on outdated ones and `--settings` creating `.claude/settings.json`, then checking them, failing on any violation, and reporting what the project lacks
- Add `writeAgentFiles`, `checkAgentFiles` and `loadHostedSource` to `future/metalbrain/commands`, the two steps of that sync for a host to call over its own staged files, and the source it calls them on; `future/metalbrain/commands/constants` lists the parts, checks and reports they take, as `agentFileParts`, `agentFileChecks` and `agentFileReports`, each name typed as `AgentFilePart`, `AgentFileCheck` and `AgentFileReport`, a failed check as `AgentFileFailure`
- Change `engrenage sync` to write and check the agent files `.config/metalbrain.ts` states where the project has one, and to name the package of a generator writing outside its rules, no longer its extension
- Add `host.listDeniedPermissions` to `.config/metalbrain.ts`, the permissions `.claude/settings.json` denies
- Add `host.locateExport` to `.config/metalbrain.ts`, the module to load in place of the one a listed package exports, by which a package listing itself through `defineMetalbrainConfig` contributes from its source, without a build
- Add `host.listDirectives` to `.config/metalbrain.ts`, the directives and line markers others fill or own in instruction files, which `metalbrain sync` and `agents hints` leave as they are
- Change `metalbrain agents hints` to run on either config, rendering the instruction files alone, without the reports and checks of `engrenage sync`
- Add `selectPreferredAgents` to `future/metalbrain/runtimes`
- Change `ProjectSource.loadCodeFiles` to allow answering `undefined` for rules on code to load whatever the file
- Remove! `defaultLabelColor` from `github/constants`
  Migrate: read a label's color from the loaded config, which fills it in.
- Change! `requireCurrentRepository` of `future/metalbrain/planning` to take `{ option, hint }`, and `formatUncitableCitations` of `future/metalbrain/records` the option listing lasting paths
  Migrate: pass where the project states its repository as `option`, the former third argument as `hint`, and `citations.lastingOption` to `formatUncitableCitations`.
- Change! `PlanningHost`, and the host `checkGithubCommand` takes, to require `repositoryOption`, `CitationPolicy` to require `lastingOption`, and the operations of `future/metalbrain/runtimes` reading skill templates to require `describeOption`
  Migrate: state in each where the project sets the option, as messages say it.
- Change! `resolveHookDirectory` to be exported by `future/metalbrain/hooks`, no longer by `future/metalbrain/runtimes`
  Migrate: import it from `@auaust/engrenage/future/metalbrain/hooks`.
- Change! `addRuleCommand` from `metalbrain/constants` to `future/metalbrain/commands/constants`
  Migrate: import it from `@auaust/engrenage/future/metalbrain/commands/constants`.
- Add `agentsPackageSource` and `instructionEntry` to `future/metalbrain/instructions/constants`, which `metalbrain/constants` still exports
- Add `defineMetalbrainConfig` to `@auaust/engrenage/metalbrain`, giving `.config/metalbrain.ts` what the engrenage config states and engrenage's answers as its `host`, beside metalbrain's own options, typed `MetalbrainDefinition`; it fails on an option of metalbrain's still set in the engrenage config, naming its new place
- Add the `agents.stopChecks` slot, whose entries answer why an agent run may not stop yet
- Add `ownFeatures` to `future/metalbrain/commands/constants`, the names `@extension` blocks know metalbrain's own features by
- Fix a definer bound with `.at(import.meta.url)` loading the config of the working directory instead of the project holding the file
- Change `engrenage init` to install the agent files, rules, backlog and Claude settings `.config/metalbrain.ts` states where the project has one
- Change `future/metalbrain/instructions` to read the texts of the package `@auaust/metalbrain` at `@auaust/metalbrain/<kind>s/<name>.md`, any other package's staying at `<package>/metalbrain/<kind>s/<name>.md`
- Add `formatTextReference` and `readInstructionPath` to `future/metalbrain/instructions`, writing and reading a reference to a package's text, and `metalbrainPackage` to `future/metalbrain/instructions/constants`
- Add `ContributingPackage` to `future/metalbrain/facts`, `listContributingPackages` to `future/metalbrain/instructions` and `shipsOthersFlag` to its `constants`, stating which packages contribute and whether each ships another's texts
- Change `isSkillFileReference` of `future/metalbrain/instructions` to know a shared file only at the path its package exports its texts at
