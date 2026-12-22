---
paths:
  - src/**
---

# Project map: src

```
src/  foundation < nexus < batiment < metalbrain < project < tools < workflows  The published library: ESM-only Node tooling modules the package entries expose to the projects installing it, never browser runtime code.  (global roles: types constants.ts *.d.ts *.config.ts extension.ts)
├─ batiment/  #batiment/…  report < languages < effects < roles < scopes < environments < structure < context  The language- and tool-agnostic architectural model: walks the project, reads its metafiles and builds scopes, environments, namespaces, domains, roles and their boundaries from the facts it receives.  [debt: An architectural model standing apart from the tools engrenage orchestrates, hosted here by an earlier decision outside engrenage's Compass.]
│  ├─ context  The context port a host answers with root and scope facts, and the driver running discovery and each scope's walk over its answers.
│  ├─ effects  The effect model: the level scale and its purposes, ranks of units and their members, and the charges a use costs against a ceiling.
│  ├─ environments  Declare environment presets, their registrations and placements, and resolve the environment of each file they cover.
│  ├─ languages  The language extension contract and its registry: each language's identity, the registry collected from language extensions, and the language of a file.
│  ├─ report  The structure report's diagnostics and their codes, shared by every batiment domain.
│  ├─ roles  Declare role contracts.
│  ├─ scopes  Build the scope tree: the root workspace, the workspaces in it and the IDs of their namespaces; declare namespace kinds, their relations and the namespace and domain declarations structuring them.
│  └─ structure  The structure model a walk yields: its nodes, roles and boundaries, its metafiles merged over declarations, and the checks and renderings of its report.
├─ foundation/  #foundation/…  Primitives without project knowledge.
│  ├─ blocks  Composable content blocks for generated files.
│  ├─ data  Resolve files shipped with the package.
│  ├─ filesystem  Read, stage and write project files.
│  ├─ jsdoc  Parse, print and measure JSDoc blocks.
│  ├─ json  Read and edit JSON while preserving its formatting and comments, through jsonc-parser's edit API.
│  ├─ markdown  Parse Markdown structure: frontmatter, sections and prose; render Markdown tables.
│  ├─ matching  Match and rank text against queries: the query tree, swappable matchers and field-weighted ranking.
│  ├─ modules  Load lazily imported modules, resolve the export they provide, and resolve specifiers through a manifest's `imports` map.
│  ├─ options  Declare and validate configuration options.
│  ├─ processes  Run external processes.
│  ├─ references  Parse and render references to GitHub repositories, issues and local issue drafts, in every form they are written in.
│  ├─ shell  Parse shell commands into the simple commands they run, and quote words for them.
│  ├─ thrown  Report thrown values of any type as readable text.
│  ├─ time  Read points in time from durations back from a reference time and from ISO 8601 dates and date-times.
│  └─ toml  Read and write TOML files as plain values, through confbox's parser and serializer.
├─ metalbrain/  #metalbrain/…  facts < records < * < instructions < runtimes  The agent layer the `metalbrain` commands serve: the facts instructions render from, agent records and their kinds, instruction files and runtime hooks.  [debt: An agent layer of its own, beyond the agent setup engrenage syncs, hosted here by an earlier decision outside engrenage's Compass.]
│  ├─ backlog*  The backlog record kind: its declaration, its categories and how its entries list.
│  ├─ debt  The debt record: the `@debt` marker a comment opens with, the statement it states, and the listing of a project's markers from the comments its host reads.
│  ├─ facts*  The manifest instructions render from: the config values agents need, word caps and output limit, and the sources of instruction fragments.
│  ├─ instructions*{builtins}  The instruction registry of sections, rules and skills built-ins and extensions register, and the instruction files: parse them, resolve their references and render their fragments and generated frontmatter, and hint at mechanical defects in their prose.
│  │  └─ builtins  The built-in instruction entries: engrenage's own sections, rules, and skills with the agents they define.
│  ├─ kinds  Every record kind together: the kind an entry ID or a kind name names, how each kind's entries print on one line and the namespace check across kinds.
│  ├─ logs{lookup}  The friction, discarded, pending, missing and instruction-lapse record kinds, each one YAML file, over the cheap kind lookup.
│  │  └─ lookup  Find a log kind by name from its declaration alone, so command declarations read the kinds without loading the record core.
│  ├─ records*  The record core: the kind contract, its YAML store, entry IDs, creation times, taps, schema and word-cap checks, ranked search, and the generated index.
│  └─ runtimes*{hooks}  Agent runtimes: the Claude runtime's constants and transcripts, agent runs and their stats, hook settings sync and checks, dispatch environments, hook payload checks and the ports hosts fill, over the cheap hook core.
│     └─ hooks  The cheap hook core: log each tool call with its duration, output size and dollar cost, share the reports agents write in worktrees, warn subagents past their thoroughness limit and write hook outputs, loading only Node builtins and the model facts so hooks fire cheaply.
├─ nexus/  #nexus/…  entries < reports < scenarios < cli < program-extensions < discovery < defaults < testing  Shared program-building tooling: command definition and grouping, program runs, reporting and interop helpers that know nothing of the project engrenage orchestrates.  [debt: A tooling area of its own, shared by engrenage, metalbrain and outside consumers, hosted here outside engrenage's Compass pending a split.]
│  ├─ cli  Define commands and command groups, create programs from them and run those programs with their run context, run options and error output.
│  ├─ defaults*{launch}  Run programs with default output and extensions.
│  │  └─ launch  Launch a program from its executable: enable Node's module compile cache, then load the program and nexus's run engine, so the cache covers them.
│  ├─ discovery  Find the programs in directories the caller names and mount them as commands.
│  ├─ entries  The entries a report is made of: their types, the constructors building them and the styled text and durations they hold.
│  ├─ extensions  The extension registry each host instantiates with its own extension shape, slot map and activation: collect its extensions, check their ownership and order their contributions.
│  ├─ program-extensions{chain help output timings verbosity version}  Provide the extensions a program's runs may use, each replaceable.
│  │  ├─ chain  Run several invocations in one process, --next separating them.
│  │  ├─ help  Print the contract of a program's commands, on --help, through the help command and at a group given no command.
│  │  ├─ output  Choose the scenario a run prints for, on --output.
│  │  ├─ timings  Print how long a run's phases took, on --timings and at debug verbosity.
│  │  ├─ verbosity  Set a run's verbosity, on --silent, --quiet, --verbose and --debug.
│  │  └─ version  Print a program's version on --version.
│  ├─ reports  Report typed messages to the handler the running program chooses, showing only those the run's verbosity allows.
│  ├─ scenarios  Resolve the output scenario a run prints for, from a flag or the program's ordered detectors, and load the printer bound to it.
│  └─ testing*  Run a program or one command in a test and hand back its reports and outcome.
├─ project/  #project/…  config < commands < languages < docs < baseline < format < presets < roles < steps < sync < gate < cache < tsconfig < package < environments < build < workspaces < generators < structure  Tool-agnostic project models and contract domains.
│  ├─ baseline*{editions}  Resolve browser support targets from Baseline editions.
│  │  └─ editions  Browser targets for each Baseline edition.
│  ├─ build  Resolve build outputs and the emitted package manifest.
│  ├─ cache  Cache directory of the project's tools.
│  ├─ commands  Contract of the commands extensions contribute to engrenage's CLI.
│  ├─ config  Load and resolve declarative configuration sections.
│  ├─ docs*  Doc tags, their presets and the documented exports of source files.
│  ├─ environments  Configure each environment's JavaScript side: options, sections, tsconfig and package fields.
│  ├─ format*  Formatting contracts shared by tool adapters.
│  ├─ gate  Contract of the steps the gate runs.
│  ├─ generators  Declare each scope's code generators, with the input globs triggering them and the output globs they write, and run them before the gate's steps read their output.
│  ├─ languages  Engrenage's facts about each registered language, keyed by its batiment name: its comment syntax and the engrenage commands running its toolchain, and the generic languages no tool registers.
│  ├─ package*  Read and synchronize the project package manifest.
│  ├─ presets  Project presets and their resolved traits.
│  ├─ roles*  Contribute the generic role presets and own the `roles` slot.
│  ├─ steps  Contracts and helpers for project initialization steps.
│  ├─ structure  Bind the batiment structure model to the config, TypeScript resolution, the project-map rule files and the gate.
│  ├─ sync  Run the sync targets and settle the files they change.
│  ├─ tsconfig  Compose TypeScript project configurations.
│  └─ workspaces  Resolve workspace groups and their projects.
├─ tools/  #tools/…  One domain per external tool, holding its adapters.
│  ├─ agents{claude}  Holds the Claude runtime registration until it joins `tools/metalbrain/claude`.
│  │  └─ claude  The Claude runtime: its constants and headless dispatch.
│  ├─ changesets*{changelog* migrations}  Configure release versioning and changelogs.
│  │  ├─ changelog*  Engrenage's changelog format: render changesets' release lines in it and parse the changeset summaries and changelogs written in it.
│  │  └─ migrations  List the migration notes between two versions of a package from its installed changelog, and show engrenage's after sync upgrades it.
│  ├─ eslint*{effects roles*}  Configure lint rules and project-aware checks.
│  │  ├─ effects  The ECMAScript application of the effects model: turning syntax into effect charges.
│  │  └─ roles*  Role presets with their own lint rules, and those rules' loaders by role name, loadable without ESLint.
│  ├─ git*  Configure Git conventions and repository files.
│  ├─ github*{issues/{api contract drafts planning reads writes}}  Generate GitHub repository workflows; holds the GitHub issue namespace.
│  │  └─ issues/  api < contract < reads < writes < drafts < planning  GitHub issues: API access, the issue contract, issue reads, direct writes and local drafts.
│  │     ├─ api  Reach GitHub's API: token, repositories and requests.
│  │     ├─ contract  Parse, fetch and check issues against the issue contract, including direct `gh` issue reads and writes.
│  │     ├─ drafts  Read, check and publish local issue drafts.
│  │     ├─ planning  Activate GitHub planning: the snapshot, the planning sheet and the skills gated on it.
│  │     ├─ reads  Read issues of registered repositories: the local cache, its freshness, gists, sections and searches.
│  │     └─ writes  Write issues of registered repositories outside drafts: comments and closing.
│  ├─ jscpd  Detect duplicate code.
│  ├─ lefthook  Configure local Git hooks.
│  ├─ metalbrain*{claude*}  Engrenage's wrapper around metalbrain: the agents config section, init steps, sync targets and the host checks agent hooks call.  [debt: Wraps metalbrain beyond the agent setup engrenage syncs, such as the host checks agent hooks call, only because metalbrain lives here by an earlier decision outside engrenage's Compass.]
│  │  └─ claude*  Engrenage's Claude glue: Claude's init steps, settings sync and word-cap check.
│  ├─ nexus  Engrenage's wrapper around nexus: the config each run resolves once with its configured debug, the scripts programs' layout, command source and package scripts, and the stale-barrel explanation its programs run with.
│  ├─ pnpm*  Configure package management and dependency policies.
│  ├─ prettier*  Configure code formatting.
│  ├─ pytest  Test Python code with pytest: the `pytest` command, its toolchain entry, gate step, synced `pytest.toml`, cache, and the Ruff rules its idioms break on the files it collects.
│  ├─ ruff  Format and lint Python code with Ruff: the `ruff` command, its toolchain entries, gate step, synced `ruff.toml` with the per-file rule ignores other tools contribute, cache and editor setup.
│  ├─ shopify{theme{preset}}  Configure Shopify apps and themes.
│  │  └─ theme{preset}  Format Shopify theme files and contribute the `shopify-theme` preset.
│  │     └─ preset  The `shopify-theme` preset's structure in each scope selecting it: the theme's namespaces, Liquid environment and Vite output.
│  ├─ tsdown*  Configure package bundling and packaging validation.
│  ├─ ty  Type-check Python code with ty: the `ty` command, its toolchain entry, gate step, synced `ty.toml` and editor setup.
│  ├─ typescript*{tsc}  Configure and run TypeScript checks.
│  │  └─ tsc  Run the TypeScript compiler.
│  ├─ uv  Run Python projects through uv: the `uv` command, its toolchain entry, running a Python project's tools for commands and gate steps, writing and listing their config files in each Python directory and failing on the `pyproject.toml` tables those files shadow, and the environments and bytecode caches it leaves uncommitted.
│  ├─ vite*  Configure application builds and development servers.
│  ├─ vitest*  Configure and run source and distribution tests.
│  └─ vscode*  Configure editor settings and extension recommendations.
└─ workflows/  #workflows/…  Composition of tools into the config and commands.
   ├─ builtins*[collects: extension]  List every built-in extension.
   ├─ cli  Compose command definitions and their execution context.
   ├─ config*  Compose and validate the complete project configuration.
   ├─ extensions*  The extension author's surface: `defineExtension` and the contracts extensions implement and read.
   ├─ gate  Coordinate commit and agent verification gates.
   ├─ init  Initialize projects through ordered setup steps.
   └─ sync  Sync the package manifest and check its publishing.
```
