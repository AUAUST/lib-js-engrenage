---
paths:
  - src/**
---

# Project map: src

```
src/  foundation < nexus < batiment < metalbrain < project < tools < workflows  The published library: ESM-only Node tooling modules the package entries expose to the projects installing it, never browser runtime code.  (global roles: types constants.ts *.d.ts *.config.ts .config/*.ts tsconfig.json tsconfig.*.json extension.ts)
├─ batiment/  #batiment/…  files < report < members < languages < effects < roles < scopes < environments < structure < context < typescript  The architectural model: a core knowing no language or tool, which walks the project, reads its metafiles and builds scopes, environments, namespaces, domains, roles and their boundaries from the facts it receives, and the language extensions giving it a language's facts.  [debt: An architectural model standing apart from the tools engrenage orchestrates, hosted here by an earlier decision outside engrenage's Compass.]
│  ├─ context  The ports a host answers, with the root and scope facts of the context and with what commands read of the project, and the driver running discovery and each scope's walk over the context's answers.
│  ├─ effects  The effect model: the level scale and its purposes, ranks of units and their members, and the charges a use costs against a ceiling.
│  ├─ environments  Declare environment presets, their registrations and placements, and resolve the environment of each file they cover.
│  ├─ files  The port through which batiment reads the project's files, and the path helpers its walk needs.
│  ├─ languages  The language extension contract and its registry: each language's identity, the fields extensions add to structure members, the registry collected from language extensions, and the language of a file.
│  ├─ members  What every member of the structure declares alike, whatever its kind.
│  ├─ report  The structure report's diagnostics and their codes, shared by every batiment domain.
│  ├─ roles  Declare role contracts.
│  ├─ scopes  Build the scope tree: the root workspace, the workspaces in it and the IDs of their namespaces; declare namespace kinds, their relations and the namespace and domain declarations structuring them.
│  ├─ structure  The structure model a walk yields: its nodes, roles and boundaries, its metafiles merged over declarations, and the checks and renderings of its report.
│  └─ typescript{effects lint}  Batiment's TypeScript extension: the TypeScript and JavaScript languages, the options TypeScript is selected with, the export style of roles, how a root entry re-exports a role or a domain, the package subpaths of domains and roles, the reader of both languages' imports and what a lint rule reads of them, and the loading of its lint plugin, over batiment's public surface only.
│     ├─ effects  What effects mean for TypeScript and JavaScript modules: ranks of modules by import specifier, over the table a host ships, and the charges a file's syntax and types make.
│     └─ lint  The ESLint plugin holding files of TypeScript and JavaScript modules to the structure a host resolved: its rules, the packs grouping them and their types.
├─ foundation/  #foundation/…  Primitives without project knowledge.
│  ├─ accessors  Compute an object's fields once, each on its first read.
│  ├─ blocks  Mark blocks in a text and fill their content.
│  ├─ comments  Read the comments of a text from the delimiters its caller gives.
│  ├─ config  Find, import and cache the config file of a tool named by its caller.
│  ├─ data  Resolve files shipped with the package, and find the packages a project has installed.
│  ├─ filesystem  Read, stage and write project files.
│  ├─ jsdoc  Parse, print and measure JSDoc blocks.
│  ├─ json  Read and edit JSON while preserving its formatting and comments, through jsonc-parser's edit API.
│  ├─ markdown  Parse Markdown structure: frontmatter, sections and prose; render Markdown tables.
│  ├─ modules  Load lazily imported modules, resolve the export they provide, and resolve specifiers through a manifest's `imports` map.
│  ├─ options  Declare and validate configuration options.
│  ├─ processes  Prepare external processes: their binary, their arguments and the lock keeping two from running at once.
│  ├─ references  Parse and render references to GitHub repositories, issues and local issue drafts, in every form they are written in.
│  ├─ shell  Parse shell commands into the simple commands they run, and quote words for them.
│  ├─ thrown  Report thrown values of any type as readable text.
│  └─ toml  Read and write TOML files as plain values, through confbox's parser and serializer.
├─ metalbrain/  #metalbrain/…  files < workspace < facts < records < * < git < instructions < runtimes < planning < claude < config < lint < commands  The agent layer the `metalbrain` commands serve: the facts instructions render from, agent records and their kinds, instruction files, runtime hooks and issue planning.  [debt: An agent layer of its own, beyond the agent setup engrenage syncs, hosted here by an earlier decision outside engrenage's Compass.]
│  ├─ backlog*  The backlog record kind: its declaration, its categories and how its entries list.
│  ├─ claude*{checks hooks}  Metalbrain's Claude Code harness: the runtime it contributes, its files and frontmatter, headless client, settings sync and check, the runs recorded from its transcripts, and the hook checks with the port their host answers, over metalbrain's public surface and its own cheap hook core.
│  │  ├─ checks  The checks Claude Code's hook events run beyond the cheap hook core: the guards of tool calls, the output limit, the lint notice, the recording of runs and the choice of the stops gated, over a host answering facts and gating stops, each loaded only when called.
│  │  └─ hooks  Claude Code's cheap hook core: read its payloads and transcripts, log each tool call, share the reports agents write in worktrees, check subagents' thoroughness and write hook outputs, loading only Node builtins, metalbrain's hook core and the facts it ships.
│  ├─ commands*  The host answering metalbrain's commands and hooks, from the source a config states a project through.
│  ├─ config*  Metalbrain's own config file: its definer, its options with their defaults, and its loading, none read from the project's other files.
│  ├─ debt*  The debt record: the `@debt` marker a comment opens with, the statement it states, and the listing of a project's markers from the comments its host reads.
│  ├─ facts*  The manifest instructions render from: the config values agents need, word caps and output limit, and the sources of instruction fragments.
│  ├─ files*  The port through which metalbrain reads and writes the project's files, and the path helpers it needs.
│  ├─ git  What metalbrain reads of a Git repository itself: Git's own output, the lines a checkout changed, and the paths its ignore rules or .gitignore patterns keep from other checkouts.
│  ├─ hooks*  The cheap core any harness's hooks share: thoroughness limits and warnings, model facts and prices, and the main worktree lookup, loading only Node builtins and the facts it ships so hooks fire cheaply.
│  ├─ instructions*{builtins{agents skills}}  The instruction registry of sections, rules, skills and agents built-ins and extensions register, and the instruction files: parse them, resolve their references and render their fragments and generated frontmatter, check their citations, readings, named files, table cells and word caps, and hint at mechanical defects in their prose.
│  │  └─ builtins{agents skills}  The built-in instruction entries: metalbrain's own sections, rules, skills and agents.
│  │     ├─ agents  The built-in agent entries, each naming the skill body it shares.
│  │     └─ skills  The built-in skill entries, each valuing the documents and rules its readers read.
│  ├─ kinds*  Every record kind together: the kind an entry ID or a kind name names, how each kind's entries print on one line and the namespace check across kinds.
│  ├─ lint*  Metalbrain's ESLint plugin: the rules holding files to the formats metalbrain defines, the packs grouping them and their types.
│  ├─ logs{lookup}  The friction, discarded, pending, missing and instruction-lapse record kinds, each one YAML file, over the cheap kind lookup.
│  │  └─ lookup  Find a log kind by name from its declaration alone, so command declarations read the kinds without loading the record core.
│  ├─ planning*{issues/{api contract drafts host labels reads writes} options}  Plan work as GitHub issues: the planning sheet, the instructions of planning agents, the options it acts on, whether a brief's issues and drafts are ready, and the namespace reading, checking and writing issues.
│  │  ├─ issues/  host < api < labels < contract < reads < writes < drafts  GitHub issues: what planning needs from its host, API access, repository labels, the issue contract, issue reads, direct writes and local drafts.
│  │  │  ├─ api  Reach GitHub's API: token, repositories and requests.
│  │  │  ├─ contract  Parse, fetch and check issues against the issue contract, including direct `gh` issue reads and writes.
│  │  │  ├─ drafts  Read, check and publish local issue drafts.
│  │  │  ├─ host  What planning needs from its host: the workspace, planning options, word caps, cache directory, reporter, the port settling writes, and the reader of Git.
│  │  │  ├─ labels  Compare a repository's labels with the declared ones, sync them and prune the undeclared ones.
│  │  │  ├─ reads  Read issues of registered repositories: the local cache, its freshness, gists, sections and searches.
│  │  │  └─ writes  Write issues of registered repositories outside drafts: comments and closing.
│  │  └─ options  Declare the options planning acts on: whether it runs, the registered repositories and the issue contract's names.
│  ├─ records*{matching time}  The record core: the kind contract, its YAML store, entry IDs, creation times, taps, schema and word-cap checks, ranked search, the paths a text cites, and the generated index.
│  │  ├─ matching  Match and rank text against queries: the query tree, swappable matchers and field-weighted ranking.
│  │  └─ time  Read points in time from durations back from a reference time and from ISO 8601 dates and date-times.
│  ├─ runtimes*  Agent runtimes, whatever the harness: the port a harness fills, the instruction files installed, updated, filled and checked in its directories, agent runs and their stats, dispatch environments, hook payload checks and the ports hosts fill, over the cheap hook core.
│  └─ workspace*  The workspace agents work in: its root, its files, the directory holding metalbrain's state and the agents working there.
├─ nexus/  #nexus/…  The extension registry each host instantiates with its own slots.
│  └─ extensions  The extension registry each host instantiates with its own extension shape, slot map and activation: collect its extensions, check their ownership and order their contributions.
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
│  ├─ changesets*{changelog* migrations}  Configure release versioning and changelogs.
│  │  ├─ changelog*  Engrenage's changelog format: render changesets' release lines in it and parse the changeset summaries and changelogs written in it.
│  │  └─ migrations  List the migration notes between two versions of a package from its installed changelog, and show engrenage's after sync upgrades it.
│  ├─ eslint*{defaults roles*}  Configure lint rules and project-aware checks.
│  │  ├─ defaults  Engrenage's own lint rules, the project defaults it suggests: their plugin, its packs and their registration.
│  │  └─ roles*  Role presets with their own lint rules, and those rules' loaders by role name, loadable without ESLint.
│  ├─ extendo  Engrenage's wrapper around `@auaust/extendo`: the config each run resolves once with its configured debug, the scripts programs' layout, command source and package scripts, and the stale-barrel explanation its programs run with.
│  ├─ git*  Configure Git conventions and repository files.
│  ├─ github*  Own the `github` config section, read the repositories a project names and generate GitHub repository workflows.
│  ├─ jscpd  Detect duplicate code.
│  ├─ lefthook  Configure local Git hooks.
│  ├─ metalbrain*{agents* claude* definer integration package planning}  What adapts metalbrain to an engrenage project: the agents config section and slots, sync targets, the reference directive, init steps, and the adapters answering metalbrain's ports from the config, Git, pnpm, ESLint and the formatter.
│  │  ├─ agents*  The export listing engrenage's own instructions as any contributing package's.
│  │  ├─ claude*  Engrenage's registration of metalbrain's Claude Code harness: its init steps, settings sync target and permission list.
│  │  ├─ definer  The definer of a project's metalbrain config, loadable without the rest of the domain, as the hooks load it on every shell command.
│  │  ├─ integration  What runs only in a project on metalbrain's package: the sync and checks of its agent files, the files it writes and its lint pack.
│  │  ├─ package  The switch from engrenage's copy of metalbrain to the package a project declares, and what is reached in that package, loadable without the copy.
│  │  └─ planning  Engrenage's planning glue: the GitHub snapshot it owns, the planning sheet and the skills gated on `github.planning`.
│  ├─ pnpm*  Configure package management and dependency policies.
│  ├─ prettier*  Configure code formatting.
│  ├─ pytest  Test Python code with pytest: the `pytest` command, its toolchain entry, gate step, synced `pytest.toml`, cache, and the Ruff rules its idioms break on the files it collects.
│  ├─ ruff  Format and lint Python code with Ruff: the `ruff` command, its toolchain entries, gate steps, reader of Python imports, synced `ruff.toml` with the per-file rule ignores other tools contribute, cache and editor setup.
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
