# @auaust/engrenage

## 0.41.1

### Patch Changes

- Add structure definitions supplied by any package listed in `extensions`, as plain data under the `namespaceKinds`, `environmentPresets`, `roles`, `layouts` and `namespaces` keys of its `./batiment` export, a field the slot does not take being left out with a warning (4f46dd05c)
- Add roles such a package makes a default of the namespace kinds their `defaultIn` names, any other namespace enabling them by name (4f46dd05c)
- Add top-level namespaces such a package places on `dirs` or `files` without config, in each scope holding them, the `environments` entry of the same name overriding its `preset`, `dirs` and `files` (4f46dd05c)
- Fix top-level namespaces placed through `environments` by a preset of a structured kind, which ignored the kind's structure, roles and layout: their files are now checked, linted, formatted and mapped as the kind states, so new errors can appear, the root gives them the `#<name>` alias their kind allows, and their metafiles, `purpose`, `debt` and contributed fields apply (fe75cc34f)
- Fix top-level namespaces placed through the `files` of an `environments` entry, which held none of those files (fe75cc34f)
- Fix `environments` entries for the namespaces of the `shopify-theme` preset, whose `dirs` left the namespace in place and whose `purpose`, `debt` and contributed fields were refused (fe75cc34f)

## 0.41.0

### Minor Changes

- Add! `engrenage/max-lines-per-test-file`, an error on a test file over 500 lines, blank lines and comments excluded; `limits.testFileLines` sets another figure (0b28d61a4)
  - Migrate: split the test files it reports, moving the setup they share to `tests/helpers`, or set `limits.testFileLines` to another figure.

### Patch Changes

- Add to the files the gate treats as agent records the logs that metalbrain's config, or a package listed in `extensions`, declares, from `@auaust/metalbrain` 0.8.0 (6a70c1caa)
- Fix a listed package declaring only logs failing the config's load (6a70c1caa)

## 0.40.0

### Minor Changes

- Add `readBy` to the file resources an extension declares under `owns.files`: the names of the only gate steps reading those files, every other step leaving them out of the commit and worktree gates (1cbec8f7a)
- Add a report of each file a gate step takes although its `readBy` leaves that step out, a warning in the commit and worktree gates, which then run every step on the file, and a failure in `gate --all` (1cbec8f7a)
- Add `selects` to `gate.steps` entries, telling which files the step takes for that report (1cbec8f7a)
- Change the commit and worktree gates to run each step only on the changed files it reads, and not at all without any: metalbrain's records and scratchpad go to the new `agent records` step alone and files `git.local.files` keeps local to none, so changing only those leaves a passing gate's other checks valid (1cbec8f7a)
- Change `gate.steps` runs to receive an empty `files` when the changes they read only delete files (1cbec8f7a)
- Change metalbrain's records, now with its scratchpad, to be marked in `.gitattributes` and `.prettierignore` without `agents.preferred` too (1cbec8f7a)
- Fix the gate failing when one of metalbrain's records or local files changes while it runs, the commit keeping each record as it was staged (1cbec8f7a)
- Fix the gate passing without any check when the changes only delete files (1cbec8f7a)
- Change! the lowest release of `@auaust/metalbrain` engrenage takes to 0.7.0 (1cbec8f7a)
  - Migrate: Install `@auaust/metalbrain` 0.7.0 or later with this release of `@auaust/engrenage`, in one command, then run `pnpm engrenage sync`.
- Change! `agents.instructions` to refuse a bare list of instructions where `@auaust/metalbrain` is not installed (6af9e3cf1)
  - Migrate: In each extension stating a bare list, state `{ version: "2.0", entries }` instead, its entries written with `defineInstruction` of `@auaust/metalbrain/instructions`.

### Patch Changes

- Change Prettier to lay out `/** … */` comments alone on their lines in CSS, SCSS, Less and style blocks as it does JSDoc, wrapping their text to the line width; plain `/* … */` comments, disabled code and banners stay as written (443664f0e)
- Fix a linked checkout's fresh build reported older than its sources, and its changes misread, when engrenage runs in a commit hook, as on each commit from a worktree (b236a5c5b)
- Fix the commit gate misreading the changes of a project in a subdirectory of its repository on a commit from a worktree (b236a5c5b)

## 0.39.1

### Patch Changes

- Fix the `extension-imports` lint rule crashing on an import its package does not export or no subpath import defines (b31e8ae9e)
- Fix the commit hook guard refusing `-uno` and `-S` key IDs holding an `n`, and passing abbreviations of `--no-verify` (723c8613f)
- Change the script names `engrenage sync` refuses in `packageScripts` as pnpm's own to those of pnpm 12.31: `catalog` and `fund` added, `xmas` removed (8ad30dc07)
- Add the `agents.sites` slot, where a listed package contributes the sites sandboxed agent commands may reach, with a metalbrain declaring it (20bb29041)
- Change `engrenage sync` to allow sandboxed agent commands `registry.npmjs.org`, and `shopify.dev` in projects using Shopify, each declined through `extensions`, as in `{ "tools/pnpm": { "agents.sites": false } }` (20bb29041)
- Add metalbrain's own contributors to those `extensions` chooses among, such as `@auaust/metalbrain/github` (20bb29041)

## 0.39.0

### Minor Changes

- Add! `engrenage/forbidden-members`, an error on each top-level member of the `kinds` its options name, which reports the functions and classes a module of the `constants` role declares, tests aside (da32c85f1)
  - Migrate: move them out of the constants module, or set the rule's `kinds`, which replace these two, in the role's `rules`.
- Change! `maxCognitiveComplexity`, `maxFunctionLines` and `maxFileLines` of `format` into `cognitiveComplexity`, `functionLines` and `fileLines` of a new `limits` section (208cffddd)
  - Migrate: move each key set under `format` to its new name under `limits`.
- Change! the default cognitive complexity limit from 20 to 15 (208cffddd)
  - Migrate: simplify the functions `engrenage/cognitive-complexity` newly reports, or set `limits.cognitiveComplexity` to `20`.
- Remove! `complexityLimits` from `@auaust/engrenage/format/constants` (208cffddd)
- Add! `engrenage/max-private-members`, an error on a module, tests aside, declaring over 5 functions it does not export; its options limit `classes`, `values` and `types` too (c6137e7db)
  - Migrate: move concrete helpers to `utils`, or set `limits.privateFunctions`, or the rule in a role's `rules`, to another figure.

### Patch Changes

- Change `engrenage/max-lines` to leave files of the `constants` role without a length limit (aa8647c85)
- Add `rulesByRole` to `eslint.packs` entries: the entries a pack's rules take in the files of a role, which the role's own `rules` override (208cffddd)

## 0.38.0

### Minor Changes

- Add `roles.enable` to domains, in the config and in `.domain.json`: the opt-in roles it names apply to the domain's root files and its whole subtree (04b34f449)
- Add `[enables: …]` to the project map and `batiment map`, marking each member enabling opt-in roles (04b34f449)
- Remove! role declarations from a namespace's `roles.enable`, which takes role names only (04b34f449)
  - Migrate: Move each role declared in a namespace's `roles.enable` to its environment's `roles` with `optIn: true`, and list its name in `enable`.
- Change `roles/extension/extension-imports` to let an `extension.ts` import statically the public constants of any domain and of the namespace root (5fde05389)
- Change! `changesetsCli`, `eslint`, `metalbrain`, `packageJsonFile`, `pnpmWorkspaceFile`, `prettier`, `tsdown`, `typescript`, `vite` and `vitest` to be exported from `@auaust/engrenage/constants` only, no longer from the `constants` entry of their tool or of `package` (5fde05389)
  - Migrate: Import these names from `@auaust/engrenage/constants`.
- Remove! `buildSourcesFile` from `@auaust/engrenage/tsdown/constants` (5fde05389)
- Change the lint of an edited file to run only the rules that can report on it, about 17% faster with the same reports. (edae7221c)
- Change! an ESLint config registering `perfectionist`, `sonarjs`, `unicorn` or `unused-imports` itself to fail, even with the version engrenage holds. (edae7221c)
  - Migrate: Remove these plugins from the `plugins` of your ESLint config; engrenage registers them, so their rules stay available.
- Add the endings of the files the project's ESLint config lints to its agent hooks, so editing any other file loads neither the project's config nor engrenage; run `pnpm engrenage sync` after changing the files it lints (2e8c88a5b)
- Change! the lowest release of `@auaust/metalbrain` engrenage takes to 0.6.2 (2e8c88a5b)
  - Migrate: Install `@auaust/metalbrain` 0.6.2 or later with this release of `@auaust/engrenage`, in one command, then run `pnpm engrenage sync`.

### Patch Changes

- Fix `defineTsdownConfig` refusing a package over the runtime of an environment that holds no package entry (d15d4171a)
- Fix agents waiting on the whole Git integration before each shell command naming git: checking the command loads only what reads it (d56ec9e4b)
- Fix `engrenage sync` and the gate in metalbrain's own repository rendering its agent files from the installed release's instructions instead of its source's (f88774b53)
- Fix `typeof` tests reported twice in projects listing `@auaust/toolkit`: toolkit's `prefer-type-guard` alone reports those a guard covers (2d852a0b1)
- Add the `ignore` option of `engrenage/no-runtime-typeof`, the types whose comparisons go unreported (2d852a0b1)
- Add `rulesBeside` to `eslint.packs` entries, the rule entries a plugin takes beside another pack's rule (2d852a0b1)

## 0.37.0

### Minor Changes

- Change! engrenage to need, in a project declaring `@auaust/metalbrain`, its release 0.6.1 or any later one exporting `@auaust/metalbrain/hosting/v1`: beside one without that entry, commands stop on a message naming the package to update (5deaee622)
  - Migrate: Install `@auaust/metalbrain` 0.6.1 or later with this release of `@auaust/engrenage`, in one command, then run `pnpm engrenage sync`.
- Remove! the `agents.rules` slot (5deaee622)
  - Migrate:
    1. Move each rule generator to a package, exporting from `./agents/rules` a default `{ version: "1.0", entries: [{ name, load }] }`.
    2. Export at least one instruction from its `./agents`.
    3. List it in `extensions`.
- Remove! the `agents.fillers` slot (5deaee622)
  - Migrate: State the filled text as a slot of the instruction definition whose Markdown holds it, as `defineInstruction` of `@auaust/metalbrain/instructions` types it.
- Change! the sync targets `citations`, `fragment-files`, `readings`, `records`, `table-cells` and `word-caps` to one target, `agent-files` (5deaee622)
  - Migrate: Name `agent-files` where a script passes one of them to `engrenage sync`.
- Remove! `createClaudeSettingsStep` from `@auaust/engrenage/metalbrain/claude` (5deaee622)
  - Migrate: Run `pnpm engrenage init`, which asks for the settings as part of the agent setup.
- Change! `defineMetalbrainConfig` to state `localFiles` and `foreignDirectives` itself, refusing them as options (5deaee622)
  - Migrate: Move the patterns of `localFiles` to `git.local.files` in the engrenage config, and drop `foreignDirectives`.
- Add the export `@auaust/engrenage/agents/rules`, listing the project map as a rule metalbrain generates (5deaee622)
- Change `engrenage init` to offer the agent setup parts metalbrain names, each asked for once (5deaee622)
- Fix every command stopping on a listed package whose agent instructions are too new for the installed `@auaust/metalbrain`: they are left out with a warning naming the package to update, and what they installed stays (5deaee622)

### Patch Changes

- Fix `engrenage gate --worktree` passing over type-aware ESLint errors a change causes in files importing the changed ones: it lints the whole project, still fixing only the changed files (90b6953c8)
- Add `checkedAtDelivery` to the entries of the `gate.steps` slot: `gate --worktree` also runs the step's whole-project `check` (90b6953c8)
- Change `engrenage gate --all` to leave ESLint warnings out of its report (90b6953c8)
- Fix `batiment/import-effects` charging nothing for the modules an eager `import.meta.glob` loads in a Vite project (3b284fc9b)
- Add `readsDependencies` to the generators of the `generators` config key: the gate then runs the generator, a workspace's included, when the lockfile changes (56826dc0b)
- Add the `generators.dependencies` slot, for extensions to name the files recording the project's dependencies (56826dc0b)
- Change `engrenage gate --all` to lint a project's environments side by side, as many at once as half the machine's cores and memory hold (1134f2710)
- Add a check to the library workflows' build job, importing each published entry on the minimum Node of `engines.node` when it is below the development Node (be188fb55)
- Fix ESLint, Vite and Vitest processes keeping the engrenage config, `package.json` and tsconfigs they first read: the next lint reads an edited one, and a dev server or watcher restarts on it (b3cb55ed6)
- Add `loadConfig.current`, loading the config again when a file it read has changed (b3cb55ed6)
- Add a synced `build` script running `shopify app build` in projects holding a `shopify.app*.toml` (0ccaf3c20)
- Add the `shopify.appConfig` option naming the app config `build` uses, required when the project holds several (0ccaf3c20)
- Fix Vite builds copying the static directory's structure files, such as `.namespace.json` and `.gitkeep`, into their outputs (1f4040655)
- Change the check of an agent's stop to refuse only over lint errors no fix resolves, type errors, changesets and lint suppressions in the files that agent changed: it waits on no other gate, writes no project file, and runs no test, generator or configured command, which the commit gate still runs (236082e10)
- Add `stop` to the entries of the `gate.steps` slot, a step's check of the files an agent changed when it stops (236082e10)
- Fix a refused agent being refused again on unchanged files because another agent wrote elsewhere (236082e10)
- Fix sync writing `engrenage vite build` as the `build` script of a project that installs Vite without a Vite config file at its root (beccff5b2)
- Fix `ci:build` leaving out workspaces: in a project with workspaces, sync writes it to run the root's `build` script, then that of each workspace having one, and `ci` runs it (b8cc9b728)
- Fix errors and warnings on a workspace's `environments` options, and on the `runtime.node` they fall back to, reading as the root's: they now name the workspace (95392d85d)

## 0.36.0

### Minor Changes

- Change! commands an extension contributes to `cli.commands` to take the types of `@auaust/extendo` 0.3: one declared with 0.2 still runs but no longer type-checks (67f4c4a71)
  - Migrate: Where `package.json` declares `@auaust/extendo`, set it to `^0.3.0`, install, then apply what `pnpm engrenage migrations @auaust/extendo` prints.
- Change the help of a command group to detail only its direct subcommands, and to count the unavailable commands with the call listing them (67f4c4a71)
- Change! the slots an extension owns to state their policy in `kind` alone, `cardinality` being no longer read (474abd7b3)
  - Migrate: In each slot declaration stating `cardinality: "one"`, state `kind: "bucket"` instead; an extension only contributing to slots needs no change.
- Change! a slot declaration stating `kind: "data"` to be refused (474abd7b3)
  - Migrate: State `kind: "list"`, or `kind: "bucket"` where it also stated `cardinality: "one"`.
- Change! an entry of a hook slot, such as `sync.done`, to be refused when its `load` gives a module without a default export, instead of taking the module's only export (474abd7b3)
  - Migrate: Export the subscriber as `default`, or select it in `load`: `const { name } = await import("…"); return name;`.
- Change! an entry's fields that its slot does not know to be left out of the entry the slot's readers receive, instead of kept (474abd7b3)
- Add contributions stating the version of the slot they are written for, as `{ version, entries }`, and `formerNames` on extensions, slots and entries, by which configs and packages may still name them (474abd7b3)
- Change! `agents.instructions` to be read as the installed `@auaust/metalbrain` declares it, unknown fields being left out and named, and an installed metalbrain declaring no such slot being refused (1a6d3401b)
  - Migrate: Set `@auaust/metalbrain` to `^0.5.1` and install it together with this release of `@auaust/engrenage`, in one command, then apply what `pnpm engrenage migrations @auaust/metalbrain` prints.
- Change! a project listing a package that states only agent instructions to require `@auaust/metalbrain`, which says where packages state them, the refusal naming it (1a6d3401b)
  - Migrate: In a project listing such a package without `@auaust/metalbrain` installed, install it or remove the package from `extensions`.
- Change errors on contributions to `agents.instructions` to name the installed `@auaust/metalbrain` as the owner of the contract, and as the package to update when it is behind (1a6d3401b)
- Remove! `agentsPackageSource` and `instructionEntry` from `@auaust/engrenage/metalbrain/constants` (1a6d3401b)
  - Migrate: Import them from `@auaust/metalbrain/instructions/constants`.
- Change! config loading to refuse two files of one tool differing only by extension, such as `eslint.config.js` beside `eslint.config.ts`, instead of silently reading the first (20e3f77b2)
  - Migrate: Delete the file the error names that the project does not use.
- Remove! from `@auaust/engrenage/options/internals` `declare`, `declareList`, `declareObject`, `declareRecord`, `declareReference`, `closedObjectSchema`, `listOptionSchema`, `describeDefault`, `renderOptionPath`, `resolveListOption`, `unset`, and the types `Declaration`, `Default`, `Description`, `InputOf`, `ListAdjustment`, `ListOption`, `ManagedListOption`, `ObjectDeclaration`, `ObjectInput`, `OptionPath` and `OutputOf`, now in `@auaust/nexus/options` (6c4d10721)
  - Migrate:
    1. Add `@auaust/nexus` to your dependencies and import them from `@auaust/nexus/options`; `@auaust/engrenage/extensions` also exports the declarers but `declareReference`.
    2. Rewrite `resolveListOption(option, defaults, "a.b", reporter)` as `resolveListOption(option, defaults, { path: ["a", "b"], report })`.
- Remove! `createInputReader`, `InputLayer` and `ValueOrigin` from `@auaust/engrenage/options/internals` (6c4d10721)
  - Migrate: Use `readOptions`, `OptionSource` and `OptionOrigin` of `@auaust/nexus/options`, whose shapes differ.
- Remove! every other merging and reading helper and type from `@auaust/engrenage/options/internals`, such as `mergeLayers`, `resolveDefault`, `createOptionSchema` and `WarningReporter`, none having a replacement (6c4d10721)
- Change! `createResolver` of `@auaust/engrenage/options/internals` to require `owner`, the package whose options it reads, and to take `report` instead of `reporter` (6c4d10721)
  - Migrate: Pass `owner: { name, version }`, as `report` a function receiving each finding, and from `defaults` sources `{ name, kind: "default", value }` instead of `{ name, values }`.
- Change! `validate` of `@auaust/engrenage/options/internals` to take no `locate` (6c4d10721)
  - Migrate: Drop its fourth argument, and name the source in `subject`.
- Remove! `agentLoaderEntry` from `@auaust/engrenage/metalbrain/constants` (6c4d10721)
  - Migrate: Use `agentFillerEntry`, `agentRuleEntry` or `stopCheckEntry`, the schema of each slot it covered.
- Change! options taking an object, such as `format`, `src`, `git` or `agents`, to refuse an array, a class instance or any other object that is not plain (6c4d10721)
  - Migrate: Write a plain object, or remove the option where it held an empty array.
- Add a third argument to a section's `resolve`, the reading of its option: `reading.resolve(context)` gives the option's value and `reading.entry(key)` the reading of one entry, without restating the option's path (469f9fcdf)
- Change! an option's own `resolve` and `adjust` to take the shapes of `@auaust/nexus/options`, whose declarers the extension entry now exports (469f9fcdf)
  - Migrate:
    1. Rewrite `declaration.resolve(input, context, "a.b")` as `declaration.resolve(input, { context, path: ["a", "b"] })`.
    2. Rewrite `adjust(input, fallback, context, path)` as `adjust(input, fallback, { context, path })`, `path` listing keys.
    3. Drop a context's `reporter` held for `declareList`.
- Change! the `merge` of `declare` to take the kinds `replace`, `list` and `tree` alone (469f9fcdf)
  - Migrate: Instead of `object`, `record` or `reference`, declare the option with `declareObject` or `declareRecord`, which merge their members.
- Change! the origin of a value to the shape of `@auaust/nexus/options` (469f9fcdf)
  - Migrate: In what `config.origin` returns, read `kind` for `layer`, `"statement"` for `"input"`, and `source` for a default's `name`.
- Change the messages on invalid options to name the config file or preset setting each one, beside its whole path (469f9fcdf)
- Change! the context a field contributed to a language resolves with to hold no `reporter` (469f9fcdf)
  - Migrate: Stop reading `reporter` in the field's declaration, and refuse an invalid value in its schema.

### Patch Changes

- Change `engrenage init` to tell a project holding `engrenage.config.*` at its root that new projects hold it in `.config/`, the root form staying accepted (30e6c0984)
- Add `ExtensionChoice`, `ListAdjustment`, `ListOption` and `ManagedListOption` to the types of `@auaust/engrenage/config`, by which declarations emitted from its options name them (6c4d10721)
- Fix `engrenage eslint`, `eslint:fix` and `eslint:suppress` hanging or failing on absolute paths and globs inside the project (de652e9e2)
- Fix the edit hook labelling `info` rules `warn` when the ESLint config resets them for other files (de652e9e2)
- Add to what `sync` and `gate` print the notices and warnings on extensions: former names still written, upgraded contributions, fields ignored; the commit hooks print none (1dbdd76b4)
- Change the gate to start fewer git processes, `HEAD` and the index's location no longer being read again while neither can change (e6765c58c)
- Fix the stop hook letting through unreported failures when files changed between the gate's checks and its end (e6765c58c)
- Add `github.lintJob`, off by default, to run ESLint in a job of its own in the library workflows, through a synced `ci:lint` script, the check job leaving it out (46849adcd)
- Change the warnings on options, such as a list stating an item twice, to print once in `sync` and `gate` alone, with notices on former names and forms still written, instead of in every command and hook (8ee2f0e72)
- Change the messages on a contributed field to name the file and role setting it (8ee2f0e72)
- Change messages of `@auaust/metalbrain` on an option engrenage states, such as "Skills need `preferred`", to name where the project sets it: the engrenage config or `package.json` (29c9a6487)
- Fix `batiment/readonly-constants` refusing a schema for members that only state its types, such as a typed `StandardSchemaV1` or a Valibot schema (5f2c5e5d7)
- Change the optional fields of the entries an extension contributes to accept an explicit `undefined`, as unset (b64567a97)
- Fix unknown options reported one per object and run: each is now listed, with the known option it likely misspells (af302e5c6)

## 0.35.0

### Minor Changes

- Change! the `@auaust/metalbrain` peer range to `^0.3.0`, whose `reviewer` agent and `reviewing` skill replace `merger` and `merging` (db5573ade)
  - Migrate:
    1. Install `@auaust/engrenage@^0.35.0` and `@auaust/metalbrain@^0.3.0` in one command.
    2. Apply what `pnpm engrenage migrations @auaust/metalbrain` prints, before syncing or committing.

## 0.34.2

### Patch Changes

- Fix the migration notes of 0.34.0 and 0.33.2: the key each repository takes in `github.repositories`, and what a project past 0.33.0 still has to apply (deb027949)

## 0.34.1

### Patch Changes

- Fix `engrenage migrations` failing in a project whose config the upgrade refuses (6e9f3ec22)
- Fix `engrenage migrations` starting from an earlier upgrade, or failing without `--from`, before the first sync after an upgrade (6e9f3ec22)

## 0.34.0

### Minor Changes

- Remove! engrenage's copy of metalbrain, its `future/metalbrain` entries and texts, for `@auaust/metalbrain` (ff39b3173)
  - Migrate: where agent files hold `@reference` blocks but `package.json` lacks `@auaust/metalbrain`, before installing this release:
    1. Install `@auaust/engrenage` at `0.33.2` exactly.
    2. Apply what `pnpm engrenage migrations --from <former version>` prints, 0.33.0's notes included, installing `@auaust/metalbrain` at `^0.1.0`.
    3. Commit.
- Change! `github.repositories` to state each repository's visibility, metalbrain receiving only those stated (ff39b3173)
  - Migrate: in this order, as hooks reading a refused config check nothing; already installed, take every step due before installing, of all notes, at once:
    1. Before installing, remove `github.repositories`.
    2. Install both `@auaust/engrenage@^0.34.0` and `@auaust/metalbrain@^0.2.0` in one command.
    3. Restate each entry as `<short name>: { repository, visibility: "private" | "public" }`.
- Change! metalbrain to know the visibility of the repositories `github.repositories` states alone (ff39b3173)
  - Migrate: add the current repository and each same-scope dependency agents reference, each keyed by its package's unscoped name; with GitHub planning on, then run `pnpm metalbrain github fetch` and `pnpm engrenage sync`.
- Add! commit gate refusal of messages disclosing a repository not stated public, in projects on `@auaust/metalbrain` (ff39b3173)
- Remove! `metalbrain:rename` command, and sync's refusal of references it renamed (ff39b3173)
- Remove! `metalbrain` program, `@auaust/metalbrain` alone providing it (ff39b3173)
- Remove! commit gate hints on related backlog entries, and default refusal of `.ai/` drafts, handoffs and reports, in projects without `@auaust/metalbrain` (ff39b3173)
- Remove! `agents.runtimes` slot, `agents.preferred` accepting the agents engrenage and `@auaust/metalbrain` recognise (ff39b3173)
  - Migrate: before installing, remove from each extension its `agents.runtimes` entries, whose agent files nothing writes any more.
- Add! `@auaust/metalbrain` as an optional peer, at `^0.2.0` (ff39b3173)
- Remove! `agents.instructions` and `agents.rules` entries of `@auaust/metalbrain/planning`, metalbrain registering its own (ff39b3173)
  - Migrate: before installing, remove from `extensions` each choice naming one.
- Change! metalbrain's lint pack, sync targets, Claude settings and init steps to run only in projects on `@auaust/metalbrain`, its `eslint.packs` entry moving to the extension `@auaust/metalbrain/package` (ff39b3173)
  - Migrate: before installing, remove from `extensions` each `eslint.packs` choice of `@auaust/metalbrain`; after, restate it under `@auaust/metalbrain/package`.
- Change! sync to fail, naming `@auaust/metalbrain`, where an agent file holds a `@reference` block and the package is absent (ff39b3173)
- Change! `agents` and `github` to accept engrenage's own options only: `agents.preferred`, `agents.attribution`, `agents.instructionFiles` and `agents.gate`, `github.repositories`, `github.workflows` and `github.testShards` (ff39b3173)
  - Migrate: before installing, remove every other; projects on `@auaust/metalbrain` state them in `.config/metalbrain.ts` already.
- Remove! `@auaust/metalbrain/planning` extension, its `state.github` file moving to `@auaust/metalbrain/package`, located wherever `package.json` names a GitHub repository (ff39b3173)
  - Migrate: before installing, drop it from each extension's `requires`.

## 0.33.2

### Patch Changes

- Fix `metalbrain sync` warning of a conflict in agent files it leaves current (82370358a)
- Fix the migration notes of 0.33.0: install `@auaust/metalbrain` at `^0.1.0`, once `.config/metalbrain.ts` holds its options, and refresh the GitHub snapshot after; state `agents.codeFiles` where the `debt` rule lost files (496d210f4)
  - Migrate: where you applied 0.33.0's notes before this release, list in `agents.codeFiles` the globs of files you write code in that `.claude/rules/debt.md` lost; with GitHub planning on, run `pnpm metalbrain github fetch`, then `pnpm engrenage sync`.

## 0.33.1

### Patch Changes

- Add `bin.selfLink`: `false` keeps sync from declaring a package with commands as its own `link:.` dependency, and removes the one it wrote, so its repository runs the commands its dependencies provide (5901b5f07)
- Fix the repository of `@auaust/metalbrain` running its own source in place of the release it declares (5901b5f07)

## 0.33.0

### Minor Changes

- Add `gitReader` to `future/metalbrain/planning`, answering planning's Git reads without a host, the current repository being the one `origin` names (ec90c6ffa)
- Change! the current repository to be given by a `GitReader`'s `readRepository`, `resolveCurrentRepository` and `resolveRegisteredRepositories` leaving `future/metalbrain/planning` (ec90c6ffa)
  - Migrate: call `readRepository(root)` of `gitReader`, from `future/metalbrain/planning`; read the registered repositories from the `github` section of the loaded config.
- Remove! `commitKeywordSource` from `git/constants` (ec90c6ffa)
  - Migrate: state the pattern where you need it.
- Add `github.owners`, the GitHub users and organizations whose repositories agents may write to, the current repository's owner when unset (552d7f855)
- Add `agents.codeFiles`, the globs of files the rules on code load for (552d7f855)
- Change the files the `debt` rule loads for to those of the languages the project uses (552d7f855)
  - Migrate: where `.claude/rules/debt.md` lost files you write code in, such as the `.tsx` ones a single environment turns on, list the globs in `agents.codeFiles`.
- Change! the `model`, `tools` and `disallowedTools` of a contributed agent entry to sit under `runtimes.claude` (552d7f855)
  - Migrate: in each agent entry your packages or extensions contribute, move `model`, `tools` and `disallowedTools` into `runtimes: { claude: { … } }`.
- Change! the `SubagentCacheTtl` type to be exported by `future/metalbrain/claude` (552d7f855)
  - Migrate: import `SubagentCacheTtl` from `@auaust/engrenage/future/metalbrain/claude` instead of `future/metalbrain/runtimes`.
- Change! `subagentCacheTtls` and `defaultSubagentCacheTtl` from `future/metalbrain/runtimes/constants` to `future/metalbrain/claude/constants` (552d7f855)
  - Migrate: import them from there.
- Change! `ResolvedAgents` of `future/metalbrain/runtimes` to leave out `subagentCacheTtl` (552d7f855)
  - Migrate: read it from the `agents` section of the loaded config.
- Change! `paths` of `RuleEntry` in `future/metalbrain/instructions` to also take a function answering the globs from the project's facts (552d7f855)
  - Migrate: where you read `paths` of a contributed entry, call it when it is a function; a `RegisteredInstruction` holds the globs already answered.
- Change `declarePlanningOptions` of `future/metalbrain/planning` to declare `labels` and `owners`, and to take as `planningDefault` when the host turns planning on by itself (552d7f855)
- Add `future/metalbrain/config`, defining and loading `.config/metalbrain.ts`, its `host` key taking the answers only a host can give and every other one a value or a function computing it (b351502e0)
- Add `extensions` to `.config/metalbrain.ts`, listing the packages contributing instructions through their `./agents` export and what the project takes of each (b351502e0)
- Add `shipsOthers` to a package's `./agents` export: `true` lets it ship texts it does not register, as another package's, none of which is offered, its shared files included; `FragmentSources.unchecked` of `future/metalbrain/facts` holds the roots of such packages (b351502e0)
- Add `@auaust/engrenage/agents`, stating engrenage's own instructions for a `.config/metalbrain.ts` listing `@auaust/engrenage` (b351502e0)
- Change the errors on a listed package or an `extensions` choice to state the fix and each entry named in a slot getting none (b351502e0)
- Change `metalbrain` commands and hooks to run on `.config/metalbrain.ts` where one is found, up to the Git root, and on the engrenage config elsewhere (b351502e0)
- Change `metalbrain` errors to name an option to set where the config in use states it (b351502e0)
- Change the `metalbrain` command, hooks included, to run the program of `@auaust/metalbrain` in a project whose `package.json` declares it, failing when it is not installed (b351502e0)
- Change `engrenage sync`, `gate`, `init`, the lint pack and Git hooks to run `@auaust/metalbrain` in a project whose `package.json` declares it; sync and the gate fail, naming the fix, when it is not installed, `.config/metalbrain.ts` is missing, the engrenage config holds an option of metalbrain's, or a `@reference` names `@auaust/engrenage` for a text metalbrain ships (b351502e0)
- Change `defineMetalbrainConfig` to refuse an extension stated inline in the engrenage config with agent instructions, which metalbrain takes from packages alone (b351502e0)
- Change the `engrenage init` question on `.claude/settings.json` to name the file it creates, no longer the hooks' matchers (b351502e0)
- Add `metalbrain` to `constants`, the name of the package `@auaust/metalbrain` (b351502e0)
- Add `createConfigProvider` to `future/metalbrain/commands`, finding the projects metalbrain's own config states (b351502e0)
- Add `metalbrain sync`, writing the agent files the project's config calls for, `--check` failing on outdated ones and `--settings` creating `.claude/settings.json`, then checking them, failing on any violation, and reporting what the project lacks (b351502e0)
- Add `writeAgentFiles`, `checkAgentFiles` and `loadHostedSource` to `future/metalbrain/commands`, the two steps of that sync for a host to call over its own staged files, and the source it calls them on; `future/metalbrain/commands/constants` lists the parts, checks and reports they take, as `agentFileParts`, `agentFileChecks` and `agentFileReports`, each name typed as `AgentFilePart`, `AgentFileCheck` and `AgentFileReport`, a failed check as `AgentFileFailure` (b351502e0)
- Change `engrenage sync` to write and check the agent files `.config/metalbrain.ts` states where the project has one, and to name the package of a generator writing outside its rules, no longer its extension (b351502e0)
- Add `host.listDeniedPermissions` to `.config/metalbrain.ts`, the permissions `.claude/settings.json` denies (b351502e0)
- Add `host.locateExport` to `.config/metalbrain.ts`, the module to load in place of the one a listed package exports, by which a package listing itself through `defineMetalbrainConfig` contributes from its source, without a build (b351502e0)
- Add `host.listDirectives` to `.config/metalbrain.ts`, the directives and line markers others fill or own in instruction files, which `metalbrain sync` and `agents hints` leave as they are (b351502e0)
- Change `metalbrain agents hints` to run on either config, rendering the instruction files alone, without the reports and checks of `engrenage sync` (b351502e0)
- Add `selectPreferredAgents` to `future/metalbrain/runtimes` (b351502e0)
- Change `ProjectSource.loadCodeFiles` to allow answering `undefined` for rules on code to load whatever the file (b351502e0)
- Remove! `defaultLabelColor` from `github/constants` (b351502e0)
  - Migrate: read a label's color from the loaded config, which fills it in.
- Change! `requireCurrentRepository` of `future/metalbrain/planning` to take `{ option, hint }`, and `formatUncitableCitations` of `future/metalbrain/records` the option listing lasting paths (b351502e0)
  - Migrate: pass where the project states its repository as `option`, the former third argument as `hint`, and `citations.lastingOption` to `formatUncitableCitations`.
- Change! `PlanningHost`, and the host `checkGithubCommand` takes, to require `repositoryOption`, `CitationPolicy` to require `lastingOption`, and the operations of `future/metalbrain/runtimes` reading skill templates to require `describeOption` (b351502e0)
  - Migrate: state in each where the project sets the option, as messages say it.
- Change! `resolveHookDirectory` to be exported by `future/metalbrain/hooks`, no longer by `future/metalbrain/runtimes` (b351502e0)
  - Migrate: import it from `@auaust/engrenage/future/metalbrain/hooks`.
- Change! `addRuleCommand` from `metalbrain/constants` to `future/metalbrain/commands/constants` (b351502e0)
  - Migrate: import it from `@auaust/engrenage/future/metalbrain/commands/constants`.
- Add `agentsPackageSource` and `instructionEntry` to `future/metalbrain/instructions/constants`, which `metalbrain/constants` still exports (b351502e0)
- Add `defineMetalbrainConfig` to `@auaust/engrenage/metalbrain`, giving `.config/metalbrain.ts` what the engrenage config states and engrenage's answers as its `host`, beside metalbrain's own options, typed `MetalbrainDefinition`; it fails on an option of metalbrain's still set in the engrenage config, naming its new place (b351502e0)
- Add the `agents.stopChecks` slot, whose entries answer why an agent run may not stop yet (b351502e0)
- Add `ownFeatures` to `future/metalbrain/commands/constants`, the names `@extension` blocks know metalbrain's own features by (b351502e0)
- Fix a definer bound with `.at(import.meta.url)` loading the config of the working directory instead of the project holding the file (b351502e0)
- Change `engrenage init` to install the agent files, rules, backlog and Claude settings `.config/metalbrain.ts` states where the project has one (b351502e0)
- Change `future/metalbrain/instructions` to read the texts of the package `@auaust/metalbrain` at `@auaust/metalbrain/<kind>s/<name>.md`, any other package's staying at `<package>/metalbrain/<kind>s/<name>.md` (b351502e0)
- Add `formatTextReference` and `readInstructionPath` to `future/metalbrain/instructions`, writing and reading a reference to a package's text, and `metalbrainPackage` to `future/metalbrain/instructions/constants` (b351502e0)
- Add `ContributingPackage` to `future/metalbrain/facts`, `listContributingPackages` to `future/metalbrain/instructions` and `shipsOthersFlag` to its `constants`, stating which packages contribute and whether each ships another's texts (b351502e0)
- Change `isSkillFileReference` of `future/metalbrain/instructions` to know a shared file only at the path its package exports its texts at (b351502e0)
- Add `ProjectSource`, `createAgentCommitLister`, `createBriefHost`, `createCitationPolicy`, `createReferenceContext`, `hintInstructions`, `isProjectFile`, `listGeneratedRules`, `loadFragmentRenderer`, `loadInstructionInputs`, `loadInstructionRegistry`, `loadLoadPlans`, `loadMetalbrainFacts`, `loadIssueCheckouts`, `loadPlanningHost`, `loadWorkspace`, `locateInstruction` and `resolveRecordWriteOptions` to `future/metalbrain/commands`, answering metalbrain's planning, references, checkouts, citations, record options, instruction hints and origins, facts, registry, fragment rendering and load plans from what a config states of a project (ffc07a24a)
- Add `SourceProvider`, `SourceAgents`, `checkProjectAgents`, `createClaudeHost` and `createCommandHost` to `future/metalbrain/commands`, answering metalbrain's commands and hooks in the projects a provider finds (ffc07a24a)
- Add `HookGuards` to `future/metalbrain/claude`, the guards a host gives metalbrain's hooks (ffc07a24a)
- Add `HostFunctions` to `future/metalbrain/config`, the answers only a host can give (ffc07a24a)
- Change! `createMetalbrainFacts` and `createFragmentSources` of `future/metalbrain/facts` to take the active features' names and the packages apart, the `FragmentExtension` type going (ffc07a24a)
  - Migrate: pass `features`, the names, and `packages`, each `{ root }`, in place of `extensions`; give `createMetalbrainFacts` the `codeFiles` and `owners` it also requires.
- Change the repository of a linked checkout, or of one an agent is dispatched to, to the one its `origin` names, without reading its `package.json` (ffc07a24a)
- Change the planning sheet to name `engrenage sync` as its generator (ffc07a24a)
- Change! the Compass and planning sheet directives to metalbrain's own, `compassFiller` and `missingCompass` leaving `metalbrain/constants` (ffc07a24a)
  - Migrate: remove any `extensions` choice on `agents.fillers` naming `compass` or `planning-sheet`, which now fails.
- Change the `agents check` finding on disabled hook synchronization to name `agents.claudeSettings` (ffc07a24a)
- Change! `pnpmRunVariables` from `pnpm/constants` to `future/metalbrain/runtimes/constants` (ffc07a24a)
  - Migrate: import it from there.
- Change! `hookRoots` from `metalbrain/constants` to `future/metalbrain/commands/constants` (ffc07a24a)
  - Migrate: import it from there.
- Add `engrenage metalbrain:rename`, renaming the imports and references of what `@auaust/metalbrain` holds from their names in engrenage, in a project declaring that package; sync's refusal of old references names it (d2b1ef215)
- Deprecate! engrenage's copy of metalbrain, its `future/metalbrain` entries and texts, for `@auaust/metalbrain` (d2b1ef215)
  - Migrate:
    1. After this release's other notes, default-export `defineMetalbrainConfig.at(import.meta.url)({ … })` of `@auaust/engrenage/metalbrain` from `.config/metalbrain.ts`, moving there in the same edit, as hooks check nothing in between, each option of the engrenage config's `agents`, without that key, but `attribution`, `gate`, `instructionFiles` and `preferred`, and of its `github` but `repositories`, `testShards` and `workflows`. Drop the types of `@auaust/engrenage` annotating them.
    2. Run `pnpm engrenage sync` until it passes, and name the new file in your own rules and instructions citing the engrenage config for a moved option.
    3. Run `pnpm add -D '@auaust/metalbrain@^0.1.0'`. `node_modules/.bin/metalbrain` stays engrenage's, which hands over to it.
    4. Run `pnpm engrenage metalbrain:rename`, then `pnpm engrenage sync`.
    5. With GitHub planning on, run `pnpm metalbrain github fetch`, then `pnpm engrenage sync`.
    6. Run `pnpm engrenage gate --worktree`, then commit.
- Remove! `syncAgentFiles` from `metalbrain` (8dba93be9)
  - Migrate: call `syncAgents` of `@auaust/engrenage/metalbrain` instead, which also writes the rules `agents.rules` generators return

### Patch Changes

- Change the issue, planning, consultant and dispatch instructions to split an issue needing about three commits into sub-issues, after finding what makes it larger than stated, without changing how many agents take them (e6ca325a9)
- Change a dispatched agent's thoroughness stop to `split` whenever one work it took up still needs several whole outcomes, begun or not (e6ca325a9)
- Change `agents.preferred` to accept `claude`, and Git hooks to recognise its commits, in a project taking no agent runtime; one a declared `@auaust/metalbrain` states is accepted too (c2df24843)
- Add `recognisedAgents` and `defaultInstructionFiles` to `metalbrain/constants`, the agents engrenage recognises by itself and the default of `agents.instructionFiles` (c2df24843)
- Add `ownAgents` to `future/metalbrain/commands/constants`, the agents metalbrain has a runtime for, each with its name and variables (c2df24843)
- Change the `@auaust/extendo` engrenage runs on to `^0.2.1`, whose help states which flags apply to one command and which to the whole run (4595defad)
- Add `future/metalbrain/commands`, `future/metalbrain/debt`, `future/metalbrain/kinds` and `future/metalbrain/lint`, holding what a host uses of metalbrain's commands, debt markers, record kinds and lint plugin (82e6ddb35)
- Add to `future/metalbrain/claude`, `instructions`, `planning`, `records` and `runtimes` the operations and types a host binds metalbrain with (82e6ddb35)

## 0.32.0

### Minor Changes

- Change! the state files of `.engrenage/` to sit in `.config/engrenage/`, and `github.json` and `word-caps.json` in `.config/metalbrain/`; sync fails, naming each move, while `.engrenage/` holds one, `engrenage link` ignores the links recorded there and `engrenage migrations` needs `--from <version>` (fa2645efd)
  - Migrate:
    1. Before any `pnpm engrenage sync` or `link`, run `mkdir -p .config/engrenage .config/metalbrain`.
    2. Run `find .engrenage -name github.json -exec mv {} .config/metalbrain/ ';'`.
    3. Run `find .engrenage -name word-caps.json -exec mv {} .config/metalbrain/ ';'`.
    4. Run `find .engrenage -name '*.json' -exec mv {} .config/engrenage/ ';'`.
    5. Run `rm -r .engrenage`.
- Change! backlog sites naming a file of `.engrenage/` to fail sync once it moved (fa2645efd)
  - Migrate: For each site sync names, run `pnpm metalbrain backlog relocate <old path> <new path>`, such as `.engrenage/sync.json .config/engrenage/sync.json`.
- Add agents of their own to the `agents.instructions` slot, as entries of kind `agent` whose body is `./metalbrain/agents/<name>.md` or, through `body`, another entry's (976d87977)
- Add `frontmatter` to the `agents.runtimes` slot, stating how a runtime writes the settings of its skill and agent files (976d87977)
- Change! a skill entry of the `agents.instructions` slot to define no agent, its `agent` field being ignored (976d87977)
  - Migrate: Before syncing, which removes agent files no entry registers, move each skill entry's `agent` to an entry beside it, `{ kind: "agent", category: <the skill's>, body: "skills/<skill>", ...agent }`.
- Add `future/metalbrain/claude`, metalbrain's Claude Code harness (a191e2fac)
- Add `future/metalbrain/hooks`, the cheap core any harness's hooks share (a191e2fac)
- Add the `instructions`, `settings` and `variables` fields of an agent runtime: the instructions file it reads first, the check of its settings, and the variables of its shells, sessions and headless runs (a191e2fac)
- Fix `agents check` requiring `CLAUDE.md` and Claude's hooks of a preferred runtime other than Claude (a191e2fac)
- Change! the Claude Code exports of `future/metalbrain/runtimes` to live in `future/metalbrain/claude` (a191e2fac)
  - Migrate: Import `checkThoroughness`, `findCommandFamily`, `logToolCall`, `parseToolPayload`, `recordCallStart`, `resolveClaudeAgentTranscript`, `toHookOutput`, `HookDefinition` and `HookEvent` from `@auaust/engrenage/future/metalbrain/claude`.
- Change! the `claude…` constants of `future/metalbrain/runtimes/constants`, except `claudePermissions`, and its `hookEvents` to live in `future/metalbrain/claude/constants` (a191e2fac)
  - Migrate: Import them, and `fastTier`, from `@auaust/engrenage/future/metalbrain/claude/constants`.
- Change! the hook core of `future/metalbrain/runtimes` to live in `future/metalbrain/hooks` (a191e2fac)
  - Migrate: Import `findModelFact`, `findPriceTier`, `isThoroughnessLevel`, `parseThoroughnessState`, `readModelFacts`, `readThoroughnessLimits`, `thoroughnessExtension`, `thoroughnessLevels` and `ModelFacts` from `@auaust/engrenage/future/metalbrain/hooks`, and the constants `mainAgent`, `statsDirectory`, `thoroughnessExtension` and `thoroughnessLevels` from `@auaust/engrenage/future/metalbrain/hooks/constants`.
- Remove! `agentShellVariables` from `future/metalbrain/runtimes/constants` (a191e2fac)
  - Migrate: Read `variables.shell` of the runtime, `claudeRuntime` in `@auaust/engrenage/future/metalbrain/claude/constants` for Claude Code.
- Add `.config/engrenage.ts` as the config `engrenage init` creates, type-checked and linted with the tooling environment, whose `files` now default to `.config/*.ts` too; `engrenage.config.ts` stays accepted (3478ea5f8)
- Change! a project holding its config both at its root and in `.config/` to fail, naming the files, instead of ignoring the one in `.config/` (3478ea5f8)
  - Migrate: delete the config you do not use
- Change! `engrenageConfigFile` and `files.engrenageConfig` of `@auaust/engrenage/constants` to `.config/engrenage.ts`, the path `init` creates, instead of a stem without extension (3478ea5f8)
  - Migrate: replace uses of the stem with the path of your config file
- Change type-aware lint rules to cover the tooling environment too, root config files included, each needing a tsconfig that includes it (3478ea5f8)
- Fix a config read while it is refreshed being cached with its former content, and bound the configs kept in memory (3478ea5f8)
- Fix the lint commands reading a `.config/eslint.config.*` ESLint itself ignores (3478ea5f8)
- Fix a config held as `.config/engrenage.config.*` taking `.config/` as the project root when loaded from that directory (3478ea5f8)
- Add role, namespace and domain fields to extensions: an entry of `batiment.contributes.fields` adds an option to every role or, by its `member`, every namespace or domain, typed by augmenting `Batiment.RoleFields`, `Batiment.NamespaceFields` or `Batiment.DomainFields`, validated and defaulted; a role's `complete` finishes or refuses the value and `print` states it in the `Exports` column of project maps (b6407e6ac)
- Change! a default or preset role setting an option no extension declares to fail, naming the role and the option, instead of dropping it (b6407e6ac)
  - Migrate: Remove the option from the role preset, or contribute it as a role field.
- Change! the experimental type `StructureNode` to hold a domain's `specifier`, `exports`, `internals` and `reexport` under `contributed`, `internals` staying `undefined` where the domain leaves it to `structure.internals`; the config and `.domain.json` keep setting them (b6407e6ac)
  - Migrate: Read each from `node.contributed`, such as `node.contributed?.specifier` in place of `node.specifier`.
- Change! config layers setting `exports` on one domain: the highest layer's value replaces the others instead of joining them (b6407e6ac)
  - Migrate: List every export of the domain in the highest layer setting its `exports`.
- Change the `Exports` cells of project maps to list `index` first, then export styles and `reexport` (b6407e6ac)
- Change! what a contributed preset's `load` returns: a partial config in the config's own shape (335348622)
  - Migrate: Nest each dotted path `load` returns: `{ "src.dirs": ["lib"] }` becomes `{ src: { dirs: ["lib"] } }`.
- Change! the option path `config.origin` takes: an array of keys, such as `["src", "dirs"]` (335348622)
  - Migrate: Pass `config.origin` an array of keys instead of a dotted path.
- Change preset, workspace and root values to merge under the config as each option declares, `environments` entries per name and field (335348622)
- Fix a workspace overriding one key of an inherited record holding dotted keys dropping its other keys (335348622)
- Fix a `config-metafile-conflict` error on a default directory when the config only adjusts `src.dirs` (335348622)
- Add `false` to `git.local.files`, protecting no local file (335348622)
- Fix `git.local.files` adjustments dropping the list a preset or lower layer sets (335348622)
- Change! engrenage's own lint rules to run as the `recommended` and `preferences` packs of the built-in extension `@auaust/engrenage`, chosen in `extensions` of the engrenage config (810e7c04a)
- Remove! the lint options `comparisons`, `docs`, `imports`, `performance`, `promises` and `stylistic` (810e7c04a)
  - Migrate:
    1. `false`: turn the rules concerned, listed below, `off` in ESLint's `rules`.
    2. `true`: remove it; where it forced a rule on, turn it on in `rules`.
    3. To drop a whole pack, set `{ "@auaust/engrenage": { "eslint.packs": { preferences: false } } }` in `extensions`.
- Remove! the convention names of `comparisons`, `docs` and `performance` (810e7c04a)
  - Migrate: In ESLint's `rules`, name each convention's rule `engrenage/` and its name in kebab case, `noRuntimeTypeof` becoming `engrenage/no-runtime-typeof`; `noInvertedComparisons` becomes `engrenage/no-inverted-boolean-check`.
- Remove! the convention names of `imports` (810e7c04a)
  - Migrate: As above, except, under `engrenage/`:
    1. `exportOrder`: `sort-exports`, `sort-named-exports`.
    2. `importOrder`: `sort-imports`, `sort-named-imports`.
    3. `noUnused`: `no-unused-imports`.
    4. `noUnusedVariables`: `no-unused-vars`.
    5. `nodeProtocol`: `prefer-node-protocol`; `typeImports`: `consistent-type-imports`, `no-import-type-side-effects`.
- Remove! the convention names of `promises` (810e7c04a)
  - Migrate: As above, except, under `engrenage/`:
    1. `asyncCallbacks`: `no-async-iterator-callback`, `no-async-promise-finally`.
    2. `awaitExpressions`: `no-await-expression-member`, `prefer-top-level-await`.
    3. `promiseAggregators`: `no-await-in-promise-methods`, `no-single-promise-in-promise-methods`, `no-unsafe-promise-all-settled-values`.
    4. `promiseConstruction`: `no-promise-executor-return`, `no-multiple-promise-resolver-calls`, `no-useless-promise-resolve-reject`, `prefer-promise-static-methods`.
- Remove! the convention names of `stylistic` on functions, files, names and control flow (810e7c04a)
  - Migrate: As above, except, under `engrenage/`:
    1. `conditionals`: `no-else-return`, `no-unneeded-ternary`.
    2. `exhaustiveSwitches`: `switch-exhaustiveness-check`; `switches`: `switch-case-braces`, `no-fallthrough`.
    3. `fileLines`: `max-lines`; `functionLines`: `max-lines-per-function`.
    4. `functionDeclarations`: `prefer-function-declaration`, `adjacent-overload-signatures`, `unified-signatures`.
    5. `naming`: `naming-convention`; `voidReturns`: `no-confusing-void-expression`.
- Remove! the convention names of `stylistic` on values and types (810e7c04a)
  - Migrate: As above, except, under `engrenage/`:
    1. `assertionStyle`: `consistent-type-assertions`, `no-inferrable-types`, `no-invalid-void-type`.
    2. `assignments`: `logical-assignment-operators`, `operator-assignment`; `objects`: `object-shorthand`, `prefer-object-spread`.
    3. `numericSeparators`: `numeric-separators-style`; `textEncodingCase`: `text-encoding-identifier-case`.
    4. `typeChecks`: `prefer-optional-chain`, `prefer-readonly`.
    5. `typeStyle`: `consistent-generic-constructors`, `method-signature-style`, `no-extraneous-class`, `prefer-function-type`, `prefer-type-literal-last`.
- Change! the presets of `eslint-plugin-import-x` to follow the lint option `recommended`, with every other upstream preset, instead of `imports` (810e7c04a)
  - Migrate: Where `imports` is `false`, set `recommended: false` to drop every upstream preset, or turn the `import-x/` rules you refuse `off` in ESLint's `rules`.
- Remove! the slot `eslint.conventions` and `Engrenage.ConventionCategories` (810e7c04a)
  - Migrate: Contribute an ESLint plugin holding the rules to `eslint.packs`, its `recommended` and `preferences` configs setting them, and drop augmentations of `ConventionCategories`.
- Remove! `defineConvention`, `defineReplacement`, `defineImportReplacement`, `defineGlobalReplacement` and `delegateRule` from `@auaust/engrenage/eslint`, with the types `Convention`, `ConventionEntry`, `Delegate`, `ReportDescriptor` and `RuleOptions` (810e7c04a)
  - Migrate: Write each rule as an ESLint rule of a plugin in `eslint.packs`; take a rule's options and reports from ESLint's own types.
- Change upstream presets never to turn on a rule engrenage replaces, even where a project leaves its packs out (810e7c04a)
- Add directory descriptions to what the generators of the `agents.rules` slot return: a name, the globs of the directories described and a finished Markdown text, typed as `DirectoryDescription` in `future/metalbrain/instructions` (063d1a78f)
- Remove! the `project-map`, `environment-map` and `foreign-map` directives of instruction files (063d1a78f)
  - Migrate: Replace each block of these directives in your instruction files with a link to the map `engrenage sync` writes: `.claude/rules/project-map.md`, or `.claude/rules/project-map/<name>.md` for one environment or foreign namespace.
- Remove! `discovered` from roles, from `src`, `tests`, `bin` and `scripts`, and from the entries of `workspaces.globs` (0a61a0caa)
  - Migrate: Delete each `discovered` setting; on a role whose files export defaults, set `exports: "default"`.
- Remove! `files.discovered` from the ESLint scope references (0a61a0caa)
  - Migrate: Where the `files` or `ignores` of a lint rule you contribute name it, name the scope of an environment instead, such as `files.src`.
- Change! contributed environment presets with an unknown `execution` value to fail as their extension loads, naming the field, even when no environment uses them or one overrides that value (5a36b6669)
  - Migrate: In each preset an extension contributes to `environmentPresets`, replace or remove the `execution` values the error names.
- Change! the `EnvironmentPreset` type and `createEnvironmentPreset` to accept only the hosts, API groups and module formats engrenage knows (5a36b6669)
  - Migrate: Replace or remove the values type checking reports.
- Change! the `@auaust/extendo` engrenage runs on to `^0.2.0`, which fails a script or contributed command whose options share a short flag or a key, whose `conflicts` names an unknown option, whose names or flags no argument could match, or whose required argument follows an optional or variadic one (37990d412)
  - Migrate: update `@auaust/extendo` to `^0.2.0` where your project depends on it, and apply the notes `pnpm engrenage migrations @auaust/extendo --from 0.0.1` prints.
- Fix Python tools reporting uv as not installed when the directory they run in is missing (37990d412)
- Remove! `format` from the `Filesystem` extensions receive; sync and every command settling changes still format the files they stage (861cc1bad)
  - Migrate: Delete calls to `filesystem.format`.
- Remove! `readJsonFile` and the `FileFormatter` type from `./filesystem/internals` (861cc1bad)
  - Migrate: Replace `readJsonFile(path)` with `JSON.parse(await readFile(path, "utf-8"))`.
- Add the `project-structure` section, contributed by `@auaust/batiment`, telling agents to read the structure rule and the existing project maps, the root one and each touched top-level namespace's, before placing code or judging, planning or changing structure (7b3e31ed5)
- Change! metalbrain's instructions to stop naming the rules and commands of engrenage and batiment, the structure rule included (7b3e31ed5)
  - Migrate: Where `.claude/rules/structure.md` is installed: in `AGENTS.md`, above the line referencing `sections/shell.md`, add the lines `<!-- @reference @auaust/engrenage/metalbrain/sections/project-structure.md -->` and `<!-- @end -->`.
- Change the `environment` section to name the commands for linked repositories, code clones and another repository's checkout; every role loads 119 to 139 more words (7b3e31ed5)
- Change the check of where a request belongs to sit in the `analysis` section instead of `environment` (7b3e31ed5)
- Change `engrenage init` to set up a library that builds and passes `gate --all` unedited: it writes `src/entry.ts` instead of `src/index.ts`, a first test, `@types/node`, the `description`, `sideEffects`, `exports` and `repository` fields, the last from the `origin` remote, and formats every file it writes (1e1cce4c9)
- Change `engrenage init` to write `.changeset/config.json` itself, without a terminal, instead of running `changeset init` (1e1cce4c9)
- Change `engrenage init` to license every package `UNLICENSED`, public ones included (1e1cce4c9)
- Remove! `publicLicense` from `@auaust/engrenage/package/constants` (1e1cce4c9)
  - Migrate: Write the license name instead.
- Add a `range` option to `addDevDependency` of init step contexts (1e1cce4c9)
- Fix the gate failing before a repository's first commit (1e1cce4c9)
- Fix a first sync formatting files that the `.prettierignore` it writes ignores (1e1cce4c9)
- Change! `engrenage init` to make every library private by default, and to fail before writing anything on an unscoped one not stated public (49e0e6b47)
  - Migrate: Scope the library's name, or state `"publishConfig": { "access": "public" }` in its `package.json` before running `engrenage init`.
- Change `engrenage init` to start a missing `package.json` itself instead of running `pnpm init` (49e0e6b47)
- Change the ESLint config to require the `repository` field of `package.json` only where the checkout has an `origin` remote (49e0e6b47)
- Change! `mainRole` of `future/metalbrain/runtimes/constants` to live in `future/metalbrain/instructions/constants` (c54d29ab7)
  - Migrate: Import it from `@auaust/engrenage/future/metalbrain/instructions/constants`.
- Remove! `metalbrain/templates/compass.md`, the text a project without `agents.compass` gets staying the same (c54d29ab7)
  - Migrate: Reference `@auaust/engrenage/metalbrain/sections/compass.md`, whose block holds that text.
- Add `indexFile` to the languages an extension registers through batiment: the file making a directory a domain where an environment's roles name none (140ee937e)
- Change! an environment whose roles name no index file, and which selects neither TypeScript nor JavaScript, to take no domain from an `index.ts` (140ee937e)
  - Migrate: Give the environment an `index` role whose `file` is `index.ts`.
- Change! `indexFile` of `NamespaceFileNames` to `undefined` where neither roles nor languages name an index file (140ee937e)
- Change `engrenage init` to create `.config/lefthook.yml`; a `lefthook.yml` at the root stays accepted, `git mv lefthook.yml .config/lefthook.yml` moving it if you wish (95d006034)
- Change! sync to fail on a project holding both `lefthook.yml` and `.config/lefthook.yml`, naming them, instead of ignoring the one in `.config/` (95d006034)
  - Migrate: delete the file you do not use, lefthook reading the one at the root while both exist
- Fix a project keeping `.config/lefthook.yml` never having its gate commands synced, and being offered a second file by `engrenage init` (95d006034)
- Add maps to `extensions`, alone or in its lists, stating what the project takes of each library, built-in ones included, by library, slot and entry name, `*` standing for the others: `{ "@auaust/toolkit": { "sync.targets": false } }`; `false` for a whole library drops its instructions too (8ed5874a5)
- Add `leftOut` to the extension registry, listing the contributions to a slot the project leaves out (8ed5874a5)
- Add completion of built-in extension and slot names in those maps (8ed5874a5)
- Change! the names of the built-in extensions holding a future library's content to its package name (8ed5874a5)
  - Migrate: In `requires`, `isActive` calls and `@extension` directives, replace `project/structure` by `@auaust/batiment` and the prefix `tools/metalbrain` by `@auaust/metalbrain`.
- Remove! the built-in extension `tools/agents/claude` and its export `toolsAgentsClaude` of `@auaust/engrenage/builtins` (8ed5874a5)
  - Migrate: Use `@auaust/metalbrain/claude`, exported as `toolsMetalbrainClaude`, which registers the `claude` runtime.
- Change! `ConfigInput["extensions"]` to accept a map beside a list (8ed5874a5)
  - Migrate: In code reading or spreading `extensions` of a config input, handle a map, which is no list.
- Add linking a built library declaring no executable to `engrenage link`, which now names the executable a checkout's build lacks (f67faac45)
- Remove! `linkedExecutables` from `@auaust/engrenage/pnpm/constants` (f67faac45)
  - Migrate: Read the executables a checkout's manifest declares instead.
- Change! the `ResolvedAgents` type of `future/metalbrain/runtimes` to hold metalbrain's options alone, without `claudeSettings` and `gate` (99265dd0d)
  - Migrate: Where you read `claudeSettings` or `gate` from a `ResolvedAgents`, type it as `ProjectAgents` from `@auaust/engrenage/metalbrain`.
- Add the `ProjectAgents` type to `metalbrain`, the whole resolved `agents` config (99265dd0d)
- Change! the `auaust/` prefix of lint rules to their owner's: `batiment/` for the `structure` category but `debt-markers`, `metalbrain/` for `debt-markers`, `engrenage/` for every other rule (823da3d93)
  - Migrate:
    1. In sources, lint configs, role `rules` and suppressions files, replace `auaust/` in rule names, never `@auaust/`, by the first match below.
    2. `debt-markers`: `metalbrain/`.
    3. `import-*`, `role-*`, `domain-content`, `index-declarations`, `module-state`, `no-misplaced-tests`, `readonly-constants`, `type-only-roles`: `batiment/`.
    4. Others: `engrenage/`.
- Change! the names of the config objects engrenage builds and its `info-rules` settings key from `auaust/` to `engrenage/` (823da3d93)
  - Migrate: In lint configs reading them, replace `auaust/` by `engrenage/`.
- Remove! the `AuaustRules` type of `@auaust/engrenage/eslint` (823da3d93)
  - Migrate: Use `EngrenageRules`, `BatimentRules` or `MetalbrainRules`, by the prefix of the rules you name.
- Change `engrenage sync` to rename the lint rules it wrote to `.vscode/settings.json` under `auaust/`, keeping their severities (823da3d93)
- Add package names to `extensions`: a listed package states its rules, skills, agents and sections as plain data, `{ instructions: [...] }`, the default export of its `./agents` path, and needs no engrenage import (8986baaf1)
- Add `packages` to list slot declarations, opening a slot to listed packages at the path and key it names or, without a key, to one entry loading the package's module (8986baaf1)
- Fix what an extension installed staying once the config no longer lists it or it contributes it no more: sync removes its rules, skills, agents and `AGENTS.md` sections, keeping the project's own text (8986baaf1)
- Change! `createFragmentSources` and `createMetalbrainFacts` of `future/metalbrain/facts` to take the package shipping metalbrain's own instructions (8986baaf1)
  - Migrate: Pass `{ name, root }` of that package, `@auaust/engrenage` and its root URL, as the first argument of `createFragmentSources` and as `metalbrain` to `createMetalbrainFacts`.
- Add `metalbrain agents load`, stating by section and contributor the words the session, an agent, a skill or a path loads, those always read apart from those read on a condition (e23419991)
- Add `readings` to the entries of the `agents.instructions` slot, valuing each document and rule their readers read beyond the body as `always`, `sessions` or `condition` (e23419991)
- Add `files` to the `agents.runtimes` slot, listing the instruction files a runtime loads by itself (e23419991)
- Change! `engrenage sync` to fail when an instruction entry whose body the project holds links a document or rule its `readings` lacks, or names one nothing links (e23419991)
  - Migrate: Give each such entry `readings: { "<path under its package's metalbrain directory, without .md>": "<always, sessions or condition>" }`, as the failure lists them.
- Change the message of a hook whose program is missing to name that program alone; run `engrenage sync` to update your installed hook commands (1200508a2)
- Change! the global `AgentRuntimes` interface to live in the `Metalbrain` namespace instead of `Engrenage` (1200508a2)
  - Migrate: Where you declare an agent runtime, augment `Metalbrain.AgentRuntimes` instead of `Engrenage.AgentRuntimes`.
- Change! `claudePermissions` to export from `metalbrain/claude/constants` instead of `future/metalbrain/runtimes/constants` (1200508a2)
  - Migrate: Import it from `@auaust/engrenage/metalbrain/claude/constants`.
- Add `future/metalbrain/workspace`, the `Workspace` type stating the root, files, state directory and agents metalbrain works in, and `metalbrainStateDirectory` in `future/metalbrain/workspace/constants` (07ac18f09)
- Change! the `Agent` type to export from `future/metalbrain/workspace` instead of `future/metalbrain/runtimes` (07ac18f09)
  - Migrate: Import `Agent` from `@auaust/engrenage/future/metalbrain/workspace`.
- Add `future/metalbrain/planning`, issue planning behind metalbrain's own entry, with `declarePlanningOptions` declaring the options it acts on (dc28742b7)
- Add `future/metalbrain/files`, the `Filesystem` port of metalbrain and its file helpers (dc28742b7)
- Add the `CitationPolicy` type and `formatUncitableCitations` to `future/metalbrain/records` (dc28742b7)
- Change! the `GithubWrite` type to export from `future/metalbrain/planning` instead of `github` (dc28742b7)
  - Migrate: Import `GithubWrite` from `@auaust/engrenage/future/metalbrain/planning`.
- Change! the planning extension's name to `@auaust/metalbrain/planning` instead of `tools/github/issues/planning` (dc28742b7)
  - Migrate: Replace `tools/github/issues/planning` with `@auaust/metalbrain/planning` wherever your instruction files, such as in `@extension` blocks, or your config name the extension.
- Add `nameScope` to list slots of extensions, the entry field within each value of which entry names are unique (dc28742b7)
- Change the `agents.instructions` slot to accept entries of different kinds sharing a name, such as a skill and its agent (dc28742b7)
- Change! `wordCapsFile` to export from `metalbrain/constants` instead of `metalbrain/claude/constants` (b6407e6ac)
  - Migrate: Import it from `@auaust/engrenage/metalbrain/constants`.
- Change! `toolsGithubIssuesPlanning` of `@auaust/engrenage/builtins` to `toolsMetalbrainPlanning` (b6407e6ac)
  - Migrate: Import it under its new name.
- Remove! `declarationExtension`, `everyTypescriptExtension`, `jsxFlavours`, `moduleExtensions`, `tsxExtensions` and `typescriptExtensions` from `@auaust/engrenage/typescript/constants` (b6407e6ac)
  - Migrate: Write the extensions and JSX flavours you use instead.
- Remove! `conventionEntry` from `eslint/constants`, `missingCompassTemplate` from `metalbrain/constants`, `agentsTemplate` from `future/metalbrain/instructions/constants` and the `SkillAgent` type from `future/metalbrain/instructions` (b6407e6ac)
- Remove! `importConfigFile` and `writeFileAtomically` from `filesystem/internals` (b6407e6ac)
- Remove! `Accessors`, `applyInputDefaults`, `createAccessors` and `findValueOrigin` from `options/internals` (b6407e6ac)
- Change! the `Section` type of `extensions` to state the resolver it needs, so an extension key whose section annotates `config` with a context or key engrenage does not provide fails type checking (7532991b0)
  - Migrate: Where an extension's section reads `config`, annotate it as `ConfigResolver`, and give a `Section<Output>` return type that type as its second argument.
- Change the `ExtensionSections` type of `extensions` to accept any type, giving an empty record for one owning no config key (7532991b0)
- Add the `ConfigResolver` type to `extensions`, the config an extension's section receives (7532991b0)
- Fix `declare` giving an option with an empty object or array as its default the default's own type instead of the option's (7532991b0)
- Change! `batiment map --check` to fail on workspaces depending on each other, on top-level namespaces granted imports of each other, and on a published package depending on an unpublished workspace outside its `devDependencies` (0070a6d32)
  - Migrate: Run `pnpm batiment map --check`. Remove one side of each cycle listed; for a published package, move the workspace to `devDependencies` when only development needs it, otherwise publish it.
- Fix `batiment map` printing the scope tree's warnings a second time as errors (0070a6d32)
- Remove! the lint option `structure`: structure lint now runs as packs of `@auaust/batiment`, chosen in `extensions` of the engrenage config (025114f1f)
  - Migrate:
    1. `structure: false`: set `{ "@auaust/batiment": { "eslint.packs": false } }` in `extensions`.
    2. `structure: { importLayers: false }`: turn `batiment/import-layers` off in ESLint's `rules`; likewise for any other rule.
- Remove! `debtMarkers` from the lint option `structure`: `metalbrain/debt-markers` now runs as a pack of `@auaust/metalbrain` (025114f1f)
  - Migrate: Where `structure` or its `debtMarkers` is `false`, set `{ "@auaust/metalbrain": { "eslint.packs": false } }` in `extensions`, or turn `metalbrain/debt-markers` off in ESLint's `rules`.
- Remove! `boundaryMessages` from `@auaust/engrenage/eslint/constants` (025114f1f)
- Change! the `batiment/import-workspaces` lint rule to refuse any root file importing a workspace, tests and configuration files included, and a workspace importing by path a root file outside every top-level namespace (b72974f18)
  - Migrate: Run `pnpm engrenage eslint`. For each error of this rule, move the shared code to a top-level namespace of the root, or the importing file into the workspace.
- Fix an import between scopes being reported a second time by the rules on imports between top-level namespaces and test variants (b72974f18)
- Remove! `syncFiles`, `anchorGlobs` and `settlePreset` from `./blocks/internals` (d9e9ac35b)
- Change! the `BlockSyntax` and `BlockFillers` types to export from `./blocks/internals` instead of the root entry (d9e9ac35b)
  - Migrate: Import `BlockSyntax` and `BlockFillers` from `@auaust/engrenage/blocks/internals`.
- Remove! the `FileSync` type from the root entry (d9e9ac35b)
- Change! the structure checks to report each file of a top-level namespace, namespace or domain directory that matches no role, except `.gitkeep`: as `unselected-language` when its environment does not select its language, as `mislocated-file` when a role of another top-level namespace names it, otherwise as `unclassified-file`, each an error under `strict` and a warning under `loose` (0d4dd16e3)
  - Migrate: Run `pnpm batiment map --check`, then for each file listed, move it to where a role matches it, enable the role it needs, such as `entry` for `src/entry.ts`, declare one, or delete it.
- Change the `skip` of `Filesystem.list` to leave out matching files, not only directories (0d4dd16e3)
- Fix the structure walk reading git-ignored files, a directory holding only such files no longer counting as a domain (0d4dd16e3)
- Change! structure, role, boundary, effect and doc lint rules to place each workspace's files in the workspace's own top-level namespaces, domains and roles, as the root's (372d89f10)
  - Migrate: Run `pnpm engrenage eslint` and fix the errors it reports in workspace files, such as tests to move under the environment they test (`home/tests/src/…` for `home/src/…`), or record them with `pnpm engrenage eslint:suppress`.
- Change! `batiment map --check` and the gate to fail on import cycles between modules inside a workspace and across workspaces, reading each file only in the languages its environment selects (833f20b32)
  - Migrate: Run `pnpm batiment map --check` and break each import cycle listed, such as by moving what both modules import to a third one.
- Change `batiment map` to print every workspace's structure, its `--output json` facts holding each top-level namespace under its ID, such as `theme/src` (4a65f2801)
- Change! `batiment map --check` and the gate to fail on structure errors inside a workspace, and `engrenage sync`, its check and `engrenage init` on those that stop them at the root (4a65f2801)
  - Migrate: Run `pnpm batiment map --check` and fix what it lists, such as a missing `purpose` on the `structure` of a workspace's environment.
- Fix `batiment map` failing its check without printing the structure errors its tree does not show, such as two members sharing an address (4a65f2801)
- Change! word caps to count only the words your project writes, in every text a role always reads, preloaded skills, linked documents and path rules included, so shared text that grows no longer fails `engrenage sync` (754d120c8)
  - Migrate:
    1. Once this release's other notes are applied, delete `.config/metalbrain/word-caps.json`.
    2. Run `pnpm engrenage sync`, which records each cap anew.

### Patch Changes

- Add web search to the `gatherer` agent (eaf9b6f5b)
- Change dispatching agents to brief one agent on all the ready work of one kind, questions to an analyser and changes to a debugger or worker, never splitting it by an estimate (eaf9b6f5b)
- Change dispatched agents to pick from the titles of their brief what goes together, to stop with a coherent first step and the phases they found once the work begun shows too large, and to finish the other works when one is stopped (eaf9b6f5b)
- Change agents to close the finished issues of a stopped batch and brief the unread ones again (eaf9b6f5b)
- Change the thoroughness warnings to state the rule the agents' instructions state (eaf9b6f5b)
- Change agents to keep at most two agents in flight besides gatherers, unless the user sets another number (eaf9b6f5b)
- Change the dispatch hook to accept issues and drafts ready for a worker in a debugger's brief naming other work too (eaf9b6f5b)
- Change `planning walk check` to print the title of each ready issue, and to list as its followers ready issues for a worker and a debugger alike, each with its role and title (eaf9b6f5b)
- Change resume prompts and handoffs to be written from what the agent already knows, with no lookup until they are written (eaf9b6f5b)
- Change agents to write drafts, records, handoffs and reports whatever agents are in flight (eaf9b6f5b)
- Change the review of a large instruction change to one writer that also applies the fixes it is confident are necessary, with no further round (eaf9b6f5b)
- Change the consultant of a walk to handle every issue it is sent, as far as the code and settled records decide it, instead of one per free slot, and to put one leaf settling what the rest builds on first where nothing yet does (eaf9b6f5b)
- Change curation to dispatch one analyser per stage, and planning sessions one planner on several items (eaf9b6f5b)
- Change every role to load 62 to 266 more words, except `shape`, which loads 73 fewer (eaf9b6f5b)
- Fix a failed `pnpm view` hiding what pnpm printed: the error shows it (7fa684061)
- Change debugging main sessions to dispatch unasked each change far costlier to make than to brief and review, settling the next steps while its agent runs, and to ask before applying a fix in another repository's checkout (0612b577e)
- Change the `debugging` skill to load 110 more words in main sessions (0612b577e)
- Add the `tsconfig` role, matching the tsconfigs of `src`, `tests`, `bin`, `scripts` and `tooling`, the `commands` role, matching the other modules of a command group, and the `documents` role, matching the Markdown of `reference`, to the project maps (d0abb1e03)
- Add the `commands` and `documents` role presets to `@auaust/engrenage/roles` (d0abb1e03)
- Fix `metalbrain hook claude PreToolUse guardToolUse` letting through `kill`, `killall` and `pkill` calls and expanded `metalbrain` arguments it is meant to deny (61421216d)
- Add `trappedPrograms` and `commandPathPrefix` to `future/metalbrain/runtimes/constants` (61421216d)
- Fix import cycles and import lint missing the modules imported through a hand-declared `package.json` import that lists several targets, such as `["./src/*.ts", "./src/*.tsx"]` (a7c82f60e)
- Add lint packs of listed packages: a package in `extensions` whose `./eslint` path exports an ESLint plugin has its `recommended` and `preferences` packs run in every scope, any other pack once chosen by name, as `{ "@auaust/toolkit": { "eslint.packs": { strict: true } } }` (80ae194e6)
- Add the slot `eslint.packs`, through which an extension object contributes a plugin's packs, or a function building the plugin from each scope's config, whose packs may set rules to `info`, and states by rule the files it runs on (80ae194e6)
- Add types for the rules of listed packages in lint configs, declared by `engrenage sync` in `.config/eslint.d.ts` (80ae194e6)
- Add `loadedNames` to list slot declarations, and `chooseNames` to the extension registry, for slots whose entry names are known only once loaded (80ae194e6)
- Fix `batiment map --check` failing without an error line for what its tree only marks, such as an unclassified directory (60645022d)
- Change the migration notes `engrenage migrations` and `engrenage sync` print across several releases to run from the oldest release to the newest, the order to apply them in (be69b7d38)
- Change the messages of `batiment/index-declarations` and `batiment/import-effects` to advise a package subpath without naming `src.exports`, the option exposing one (a6a4a703c)
- Add an agents' gate step failing on import cycles between Python files, read with the project's Ruff (936ea14dd)
- Add `readers` to the rule entries of the `agents.instructions` slot, stating when the readers of each skill, agent, section or rule it names read the rule, as if that entry's `readings` held it; sync fails when a rule whose body the project holds names one no entry registers (4cb3ec0b9)
- Change the order of the sections `engrenage init` writes to a new `AGENTS.md`: `environment`, `auaust-libraries` and `verification` come last (4cb3ec0b9)
- Add a warning, on each run, naming every linked checkout whose build is stale or unrecorded and the command rebuilding it (78c6684a4)
- Fix a malformed build record in a linked checkout failing every run, `engrenage link --remove` included (78c6684a4)
- Add `rules` to namespaces and domains, in the config, `.namespace.json` and `.domain.json`: ESLint rules in the form roles take, applied to every file the member holds, sub-domains included, the innermost member winning rule by rule and all of them winning over a role's; an environment without `structure` takes them in its `.namespace.json` or, where it can state its `purpose`, in `environments.<name>` (5002eb219)
- Fix sync deleting the project's own text with a skill, agent or attribution rule file it removes: only the package's block goes, and the file once nothing else remains (9a4564714)
- Fix removing the last of several blocks sharing one end marker dropping that marker (9a4564714)
- Fix `engrenage sync` writing no barrel in a workspace, such as a `types` role's, and removing those already there (be82cb58e)
- Add a project map for each top-level namespace of a workspace, `.claude/rules/project-map/<workspace>/<namespace>.md`, linked from the overview with its import rights (865f800e9)
- Change the project map to describe import categories by top-level namespace, such as `the src namespace's files`, no longer by environment (865f800e9)
- Change the `structure` rule to name each project map by its top-level namespace, those of workspaces included, no longer by environment (865f800e9)
- Change the `structure` rule to state that ambient declarations are never support, in place of "between support and the environment" (865f800e9)
- Change the project map's notation of an import alias from `#alias/…` to `<alias>…` (865f800e9)
- Change the map of a workspace's foreign namespace to `.claude/rules/project-map/<workspace>/<namespace>.md`, apart from those of the same name in other scopes (865f800e9)
- Fix the missing project map of a foreign namespace in a project without a structured namespace (865f800e9)

## 0.31.1

### Patch Changes

- Change work in another registered repository's checkout to need no link: the main session takes the checkout from a link or from the user, asking when neither gives it, and checks before planning commits there whether its engrenage is newer than the one it is synced for, planning that upgrade as the first commit (a8eb84bf3)
- Change resume prompts to serve an agent continuing after a compaction as well as a new session, to be written with no lookup at all, and to point to a handoff file of facts only when the agent can name what the file gains (a8eb84bf3)
- Change handoff files to be deleted by whoever resumes from them once done, only the user deleting any other (a8eb84bf3)

## 0.31.0

### Minor Changes

- Remove! the declarers, run context, `CommandUsageError`, `runProgram` and command types of `future/nexus/cli`, now in `@auaust/extendo` (6e3122659)
  - Migrate:
    1. Run `pnpm add @auaust/extendo`.
    2. Import them from `@auaust/extendo`.
    3. Import `RunSettings` from `@auaust/extendo/engine`.
- Remove! `launch`, `ProgramLaunch` and `directorySource` from `future/nexus/cli` (6e3122659)
  - Migrate: Import `launch` and `ProgramLaunch` from `@auaust/extendo/launch`, `directorySource` from `@auaust/extendo/discovery`; pass the result of `directorySource` among `subcommands` without calling it.
- Remove! the report entry constructors, `styled`, `createReporter`, `densePrinter`, `renderDenseEntry`, `readReportText` and the report types from `future/nexus/cli` (6e3122659)
  - Migrate: Import them from `@auaust/extendo/reports`.
- Remove! `detectPrinter`, `nexusScenarios`, `nexusDetectors` and their types from `future/nexus/cli` (6e3122659)
  - Migrate: Import them from `@auaust/extendo/scenarios`, `nexusScenarios` as `defaultScenarios` and `nexusDetectors` as `defaultDetectors`.
- Remove! the `CommandLoader` and `LayerLoader` types from `future/nexus/cli` (6e3122659)
  - Migrate: Type a source of commands `Source<CommandEntry | CommandSource>` and a lazy value `Lazy<T, [path: CommandPath]>`, from `@auaust/extendo`; replace a loader's `label` property with `commandSource({ label, commands })`.
- Remove! the `future/nexus/cli/constants` entry (6e3122659)
  - Migrate: Import `phaseSeparator` from `@auaust/extendo/engine`; the other constants have no replacement.
- Remove! the `Reporter`, `ReportingContext` and `ReportData` types from `extensions` (6e3122659)
  - Migrate: Import them from `@auaust/extendo/reports`.
- Change! the loaders of options, choices and help texts to return the value instead of a function returning it (6e3122659)
  - Migrate: Replace `() => import("./options.ts")`, whose export is a function, with `async (path) => { const { list } = await import("./options.ts"); return list(path); }`.
- Change! a lazily loaded module to be read by its default export alone (6e3122659)
  - Migrate: Give the module a default export, or select the export by name in the loader: `const { greet } = await import("./greet.ts"); return greet;`.
- Change! the options a command loads to reach its action or `parse` in the options record, which replaces the `options` of the invocation `parse` receives last (6e3122659)
  - Migrate: Read them from the options record; where `parse` spreads its remaining keys, name the ones to keep.
- Change! `consider`, `plumbing` and `help.after` on commands, mounts and `directorySource` to annotations (6e3122659)
  - Migrate: Replace the fields with `annotations: [helpNotes({ consider, plumbing, after })]`, importing `helpNotes` from `@auaust/extendo/help` and keeping the fields given.
- Change! `chainable: false` on `command` to an annotation (6e3122659)
  - Migrate: Replace it with `annotations: [chainNotes({ chainable: false })]`, importing `chainNotes` from `@auaust/extendo/chain`.
- Change! a program's version from a field of its root command to an extension of its run (6e3122659)
  - Migrate: Remove `version` from the root `command` and pass `extensions: [...defaultExtensions, version("1.2.3")]` to the run, from `@auaust/extendo/extensions` and `@auaust/extendo/version`.
- Change! `program` to take its `root` alone, the run taking its scenarios and detectors (6e3122659)
  - Migrate: Pass the run `output: scenarioOutput({ scenarios, detectors })`, importing `scenarioOutput` from `@auaust/extendo/scenarios`, in `runProgram` or what `launch` loads.
- Remove! `printers` on commands (6e3122659)
  - Migrate: Give the run's `scenarioOutput` the printers instead.
- Change! `runProgram` to take the arguments as its `argv` setting instead of its second parameter (6e3122659)
  - Migrate: Replace `runProgram(program, argv, settings)` with `runProgram(program, { argv, ...settings })`.
- Change! a failed run to set exit code 1 before calling `onError` (6e3122659)
  - Migrate: In an `onError` that lets the run succeed, set `process.exitCode` back to `undefined`.
- Change! the `toolsNexus` export of `builtins` to `toolsExtendo`, its extension named `tools/extendo` (6e3122659)
  - Migrate: Rename each reference to either.
- Change an aborted run to exit with code 130 (6e3122659)
- Change `--version` to be accepted after any command, and `help --help` to describe the `help` command (6e3122659)
- Change an unknown option close to `--next` to suggest it (6e3122659)
- Fix scripts resolving another copy of the program tooling under `engrenage run`: they read the run context and their usage errors print without a stack hint (6e3122659)

### Patch Changes

- Fix a library's first release commit failing `sync --check`: sync lists `CHANGELOG.md` in the `files` of `package.json` before the changelog exists (587a248a0)
- Fix the worktree gate and the agents' stop gate checking every changed file again when only agent records, reports, handoffs or issue drafts changed since it passed (2ecdf4a7b)

## 0.30.1

### Patch Changes

- Change the doc word caps to apply in every enforced environment, scripts and tests included, and to the doc of an `export default` expression (62d85a508)
- Change issue checks to refuse a Facts, Leads, Assumptions or Decisions entry over 40 words, a section over 15 entries and a section over 500 words (62d85a508)
- Fix the Compass, Context and Done when word caps going unchecked on drafts, and the comment word cap on `planning issue comment` (62d85a508)
- Change when instruction changes are raised: a main session logs each one as `pending` without asking, then asks for every missing consent once and dispatches one writer at its work's end, a plan's being its last issue's (e95923d5b)
- Change what agents record of the user's words: a decision's premise is the reason it was actually taken, uncredited even when the user gave it; only as a last resort, for a decision, fact or consent resting on the user's words alone, a binding chat statement included, may a record credit them, in the form `<statement>. <Decided|Stated|Consented> by the user: "<exact words>"[, answering "<question>"]`, written only from words the agent read itself that explicitly settle that point, or as a verbatim copy of a whole such record, any other reading or reach raised for the user (fbb32dea3)
  - Migrate: remove from the instructions you own outside `@reference` blocks every requirement or invitation to credit the user, such as a source or premise format accepting `owner, <date>`.
- Change records crediting the user otherwise, `(user, <date>)` labels included, to carry no weight: their statement is weighed by its other premise, or as a lead (fbb32dea3)
- Change consent to instruction changes and exceptions to hold only in the chat where it was given, in a record quoting it as above, and in briefs asking for the change, itself or through an issue they name, which a dispatcher writes only holding that consent; a writer stops on a brief showing it missing (fbb32dea3)
- Change two records disagreeing on what the product does, whom it serves or where it sells to be raised for the user, whether or not either credits them (fbb32dea3)
- Change resume prompts to refer to the user, if at all, in the third person (fbb32dea3)
- Change the handling of a `Thoroughness stop: remainder`: to save a dispatch, the dispatcher's next agent of that role finishes the remainder before its own issue, made ready first if needed on the stopped issue's code as it stands; the remainder goes alone only when nothing else is due for that role or joining them would cause a harm the dispatcher can name; its uncommitted part is committed as `snap` on a hold branch when another agent changes files there first; the dispatching and issue-tree files grow by 8 and 14 words in every role loading them (e95923d5b)
- Change the instruction-writing skill to strike its own additions by default, keep no exception the request does not give, and justify growth per rule by a case every shorter draft gets wrong, measured from before the first change it corrects (91d66917b)

## 0.30.0

### Minor Changes

- Change! agent runs to list every issue their brief names in `issues`, replacing `issue` and `carried` in the `AgentRun` and `AgentTask` types and in recorded run files, earlier files staying readable (dc0bd797c)
- Change agent stats to tell `Thoroughness stop: remainder` from `Thoroughness stop: split`, as the outcomes `thoroughness-remainder` and `thoroughness-split` (dc0bd797c)
- Change thoroughness warnings to state by themselves what to finish, when to stop and how to open the report (dc0bd797c)
- Fix the thoroughness level of an agent whose brief follows other transcript entries, which fell back to its role's default (dc0bd797c)
- Change! the debt marking details into a `debt` rule, loaded once an agent reads a code file, the agent-records rule keeping for every agent what debt allows, on which condition and up to which limit (409bf1a28)
  - Migrate: run `pnpm metalbrain agents rules add debt`.
- Fix the refusal to resume an agent, which named an instruction section that does not exist (409bf1a28)
- Change the word-cap failure to allow raising a cap once the added words and the lack of anything to cut are justified (409bf1a28)
- Add! a sync check failing on a citation in the project's own agent instructions whose file, skill, rule or section does not exist, naming its site and the target it missed (288d0a5f9)
  - Migrate: run `pnpm engrenage sync citations` and reword each citation it lists.
- Fix citations in the shared instructions that did not name their target (288d0a5f9)

### Patch Changes

- Fix `metalbrain agents stats` failing on a run file or running marker it cannot read: run files of releases before 0.18.0 are read again, their usage unpriced under the model `unknown`, and any other unreadable file is skipped with one warning (249394f02)
- Add to `metalbrain agents stats` the issues each run's briefed issues local commits close or advance, a flag on runs that passed their first thoroughness warning with none, and with `--all` or `--since` the issues closed per million units within and past the thoroughness limit (249394f02)
- Change `planning issue read` without section names to print the issue's body after its gist, leaving out by name each section past the agents' output limit, and to print neither the cached copy's path nor section line ranges (3dc50adef)
- Change `planning issue read` with section names to print a subsection by its heading, and to print the sections an issue holds with a line naming those it lacks, failing only when it lacks them all (3dc50adef)
- Add `planning issue view` as an alias of `planning issue read` (3dc50adef)
- Add an Assumptions section to segment and plan issues (3dc50adef)
- Change resume prompts to open with `/<skill> <verb> <gist>`, the skill asked for or the session's, and to be written from the session's context alone, with no reading, search or dispatch for them, each unverified point carried over as a lead (5c76537cc)
- Change dispatchers to dispatch every issue whose Planning and Questions are settled without estimating its size, and to brief several consecutive ready issues of one agent, boundary and repository together when they share an owner domain or build on one another (c9991f019)
- Change workers and debuggers briefed several issues to deliver and commit each whole in order and report each as closed, advanced or untouched, their thoroughness ceiling ending the batch (c9991f019)
- Change thoroughness stops to open with `Thoroughness stop: remainder`, also for an outcome begun but unfinished, whose coherent part takes an ordinary `Towards` commit and whose rest the next dispatch continues uncommitted, or `Thoroughness stop: split`, whose listed outcomes become sub-issues (c9991f019)
- Change workers to stop with `Scope stop:` when the work reaches past what its issue states or assumes, or a sounder way meets its Done when with less reach (c9991f019)
- Change planners to split items only along seams, never by size, to weigh reach by domains and patterns without listing files, and to leave out changes whose present gain they cannot name (c9991f019)
- Add an Assumptions issue section holding what an item's direction rests on unverified, which workers and debuggers report as held, partly held or wrong (c9991f019)
- Change dispatchers to leave running agents alone, messaging one only when they can name what of its work would go to waste otherwise, and to change an issue before briefing anything it does not state (c9991f019)
- Change every agent to follow strict instructions, whose breach no result shows, as written, and to depart from loose ones only for a gain it can name with the same result (c9991f019)
- Change every agent to carry work on by default, interrupting, holding, splitting or deferring only for a loss it can name (c9991f019)
- Change consent for agent instructions to cover an end state of agents' behavior, the writer choosing what to edit, and gather a session's, plan's or walk's instruction changes into one writer pass at its end (c9991f019)
- Change instruction writers to replace lists and examples by the criterion deciding them, to show formats by samples, to dispatch gatherers and analysers, and to grow a role only when nothing it loads can be cut instead (c9991f019)
- Change reviews to check the code against the issue's and plan's decisions, and analysers to change code only when their request asks for or implies it (c9991f019)
- Change every role to load 25 to 240 fewer words at start, the planning, merging and consultant roles losing the most (c9991f019)
- Add a thoroughness notice at 55 % of the token limit, asking a subagent to settle the scope of its remaining work before its first warning, recorded in a run's `notices` apart from its `warnings` and counted per run in `metalbrain agents stats` (d5f181959)
- Add to `metalbrain planning walk check` the open ordered siblings each ready issue's brief may also name, as `Followers of` lines, and a `remainder` mark on ready issues that `Towards` commits already advance (6d90b7992)

## 0.29.0

### Minor Changes

- Change! the Project structure and TypeScript instructions into the `structure` and `typescript` rules, loaded only once an agent reads a code file, so sessions touching no code stop loading them (6207911a3)
  - Migrate: run `pnpm metalbrain agents rules add structure` and `pnpm metalbrain agents rules add typescript`, then remove the Project structure and TypeScript `@reference` blocks from `AGENTS.md`.
- Change issue drafts, the consultant and the design criteria to state the same rules in fewer words, dropping what the draft checks and command help already state (6207911a3)
- Change the `metalbrain planning` commands to take every issue reference form: `123`, `#123`, `toolkit.123`, `<owner>/<repo>#123` and its GitHub URL, and where a draft is taken, `new-<slug>` and `<slug>` (3e2007cfd)
- Change draft manifests to take every issue and draft reference form, unquoted numbers included, and draft titles, bodies, Roadmap gists and `resplit` reasons to take each form with a marker: `#123`, `<owner>/<repo>#123`, its GitHub URL and `#{…}` (3e2007cfd)
- Fix `#{…}` references in Roadmap gists and `resplit` reasons publishing as literal text (3e2007cfd)
- Add a note to `planning issue check` and `publish` on each `#{…}` reference in a code span, which publishes as written (3e2007cfd)
- Change agent instructions to name the issue, draft or repository a site takes instead of spelling its reference form (3e2007cfd)
- Change the `Issue:` lines of agent briefs to take every issue reference form, and their `Draft:` lines to take draft references beside the absolute path (3e2007cfd)
- Change backlog `--sites` to take every issue reference form, a bare `123` included when no file has that name (3e2007cfd)
- Fix the check of direct `gh` issue writes reading an issue URL's number in the current repository instead of the URL's (3e2007cfd)
- Fix the draft check refusing a sub-issue whose repository owner is spelled in another case than its parent's (3e2007cfd)
- Change options naming a registered repository to take its short or full name (3e2007cfd)
- Change the commit gate to take every closing keyword of GitHub and every issue reference form: `Fixes: #12` is committed as `Closes #12`, and `closes toolkit.12` as `Closes <owner>/<repo>#12` (3e2007cfd)
- Fix `planning issue check` and `walk check` missing commits that close an issue by any keyword form GitHub reads, another repository's issue included (3e2007cfd)
- Change `github.repositories` to take each repository's GitHub URL beside `owner/repo` (3e2007cfd)
- Change `planning issue check` and `walk check` to print a commit of another repository's checkout as `<owner>/<repo>@<hash>` (3e2007cfd)
- Change! `github.repositories` to refuse a short name holding anything but lowercase letters and digits separated by single hyphens, which no `<short>.123` reference could name; dropping a repository with `false` takes any name (3e2007cfd)
  - Migrate: rename the refused key: `lib-js` instead of `lib.js`
- Change! `metalbrain planning walk check` to take any issue reference, removing `--repo` (3e2007cfd)
  - Migrate: name the repository in the reference: `walk check toolkit.123` instead of `walk check 123 --repo toolkit`
- Add `agents.citations.transient` and `agents.citations.lasting`, the paths agent texts may not cite beside those git ignores, and the ignored ones they may, `.env` by default (acfccda72)
- Change `metalbrain` record writes to refuse an entry or a tap note citing a path other checkouts may lack, and to accept a site of `agents.citations.lasting` whose file is absent (acfccda72)
- Change `metalbrain planning issue` `publish`, `comment`, `close` and `check` on a draft, and the Claude hook on direct `gh` issue writes, to refuse a body or comment citing such a path (acfccda72)
- Change! `addRecord`, `updateRecord`, `moveRecord` and `findRecordViolations` from `@auaust/engrenage/future/metalbrain/records` to take the project's `citations` policy with the word cap (acfccda72)
- Fix Vite and Vitest configs failing when the environments on the package entries run different runtimes (813f09cd3)
- Add the consumer and build target of each Vite environment from the host and runtime of the engrenage environment it is named after, else the one holding its inputs (the client's defaulting to the root's `index.html`) (813f09cd3)
- Change the Vite client's build target to come from the environment holding its inputs, set on `environments.client` instead of the top-level `build.target` (813f09cd3)
- Change! `vite build` to fail on a Vite environment that is not the client and runs no engrenage environment, or whose inputs lie in several (813f09cd3)
  - Migrate: name such an environment after the engrenage environment it runs, give it inputs inside one, or state its `consumer` and `build.target`.
- Change Vite's tsconfig types per host: `vite/client` only for browser environments, `vite/types/importMeta.d.ts` for Node and isomorphic ones (813f09cd3)
- Change! a build tool's `types` and `globals` to records keyed by host (`browser`, `isomorphic`, `node`) (813f09cd3)
  - Migrate: in an extension contributing to `build.tools`, key `types` and `globals` by each host they apply to.

### Patch Changes

- Change the analyser to deliver the outcome its request needs, in the shape it needs, proposing or asking for one when none is stated or implied (2d5ca98c2)
- Change the analysis and debugging skills, run as the main session, to dispatch gatherers, analysers and debuggers on their own judgment (2d5ca98c2)
- Change the gatherer to write its briefed report file and keep to the material its brief names (2d5ca98c2)
- Change the analysis, debugging, gathering, implementation and merging skills and their shared files to state the same rules in fewer words (2d5ca98c2)
- Add further `Issue:` and `Draft:` lines to a worker's or debugger's brief: the dispatch hook checks each, refuses the brief naming every one not ready, and agent stats list the carried issues beside the run's own (e9c97065d)
- Change the dispatch hook to refuse an `Issue:` or `Draft:` line past a brief's opening lines, which it left unchecked (e9c97065d)
- Fix reports of agents isolated in a worktree: those they write under `.ai/reports/` are copied to the dispatching session's project, and a worktree dispatch briefing another report path is refused (e9c97065d)
- Change dispatchers to carry a thoroughness stop's remainder into their next dispatch beside the next ready work, and to split a remainder past one agent's worth into whole outcomes, sub-issues where an issue tree holds it (2d5ca98c2)
- Change walks to have the consultant move a stopped leaf's small remainder into the next ready issue of the same agent, or split a large one into sub-issues (2d5ca98c2)
- Change dispatchers to send gatherers and analysers unasked wherever their run costs less than the same work in their own context (2d5ca98c2)
- Change walkers to accept a deviation that stays within its issue's Done when, contracts and Decisions without a consultant run, and to start a new consultant only on a segment's close or a refused resume (2d5ca98c2)
- Change the dispatching, worktree, linked-checkout, handoff, walking and consultant instructions to about half their words (2d5ca98c2)
- Fix dispatched analysers and debuggers to hold the `Agent` tool their instructions have them dispatch with (27217ef45)
- Change the instruction-writing and curation skills and the code-style, tests, changesets, backlog, word-caps and toolkit rules to about half their words, shrinking each role's loaded instructions (2d5ca98c2)
- Change instruction writers to delete before adding, drop prose that tooling enforces, and keep every condition a cut would lose (2d5ca98c2)
- Add a refusal of agent shell commands running `npx` or `npm`, naming the pnpm form to use (be73a3ffd)
- Change the warning on an overwritten package script to name `pre<name>` and `post<name>`, which run a project's own steps around a synced script (d0516c42c)
- Change the shape and planning sessions to send wide reading, probes and record sweeps to gatherers and analysers without being asked (2d5ca98c2)
- Change issue drafts to publish once work needs them on GitHub, with dispatched agents refused publishing leaving them to their dispatcher (2d5ca98c2)
- Change a task a thoroughness stop shows past one agent's worth to be split into whole-outcome sub-issues, never parts a brief names (2d5ca98c2)
- Change findings to reach their reader in the shape the request needs, an issue or backlog entry only when it leaves the shape to the agent (2d5ca98c2)
- Change the shared `AGENTS.md` sections and the agent-records, git and attribution rules to state the same behavior in fewer words, tables of commands, checks and commit types written as lists (2d5ca98c2)
- Change agents to dispatch gatherers, analysers and debuggers without being asked wherever the run costs less than doing the work in their own context (2d5ca98c2)
- Change the analyser to deliver the outcome a request implies, in the shape it needs, suggesting or asking for one when the request leaves it open (2d5ca98c2)
- Change a thoroughness stop's report to name the settled changes, each half-done one with its failing checks, and what remains as whole outcomes (2d5ca98c2)
- Change the shared Shell section to have agents single-quote every literal argument and pass text to `sed`, `perl` or `awk` as an argument or file, never inside its program, so zsh's `=` expansion and sigils such as `@debt` no longer mangle commands or file text (ebd9dfa5d)
- Fix the git rule to list every commit type again, so agents pick a valid type before the commit gate refuses one (ebd9dfa5d)
- Change the commit hooks to let a `snap` commit land off the main branch whatever checks fail, reporting the failures; local files and partially staged ones stay refused (157006c98)
- Change the gate to also check the files earlier `snap` commits touched, until a commit of another type passes (157006c98)
- Change the commit hooks to refuse a `snap` commit on the main branch, and a merge commit bringing one no later commit completes (157006c98)
- Add `engrenage gate --defer`, which the pre-commit hook passes to leave failures for the message check (157006c98)
- Fix the advice on stale ESLint suppressions, which names the `eslint:fix` command pruning them on the files holding them (01ac2fd5d)
- Change the shared `AGENTS.md` sections and the agent-records and git rules to drop rules restated elsewhere, by a command's `--help` or output, or enforced by the commit gate, so every agent role loads about 550 fewer words (03709194c)
- Change dispatched agents to read their thoroughness ceiling, report and worktree start rules from their agent file, so main sessions no longer load them (03709194c)
- Change dispatchers to split an issue past one agent's worth into issues of their own before dispatching, never briefing part of an issue (03709194c)

## 0.28.3

### Patch Changes

- Add a `describe` setting to nexus commands, stating the text a failure and each of its causes report with in a run invoking the command or one below, the deepest command declaring one winning, while `--debug` still prints the original messages (00c348f53)

## 0.28.2

### Patch Changes

- Change the shipped agent instructions to state rules they repeated once, in fewer words (eedb6abec)
- Change the agent-records rule to leave each log's fields to its command's `--help` (eedb6abec)
- Change the main session to read resume prompt and handoff formats from a synced `.claude/shared/handoffs.md`, out of every agent's start load (eedb6abec)
- Change the merger to review the files a commit range changed as they stand at its dispatch base, never commit by commit (1414df7bb)
- Change a merger run too large for one agent to split across successors by files (1414df7bb)
- Change the shape skill to dispatch a merger unasked when its commit closes a plan boundary, as a walk does (1414df7bb)
- Change the debugging skill to let a main-session debugger dispatch gatherers and read-only analysers (1414df7bb)

## 0.28.1

### Patch Changes

- Fix `engrenage sync` writing package scripts out of the order the `package-json/sort-collections` lint expects, which failed the gate on `package.json` until fixed by hand (ce61be173)

## 0.28.0

### Minor Changes

- Change! sync to point a package's `bin` at each command's source executable, its built file to `publishConfig.bin`, and add a `link:.` self-dependency, so the package's own bins run from source in its repository (bcd62b15f)
  - Migrate: run `pnpm install` after `engrenage sync` to lock the self-dependency.
- Change `engrenage link` to point a consumer's executables at the checkout's `publishConfig.bin` when it has one (bcd62b15f)
- Change! sync to write the package scripts the installed tools contribute, overwriting a different value under their names and removing a leftover entry equal to the value they would get (284d2fe41)
  - Migrate: list each script whose own value you keep in `packageScripts: { exclude: [...] }`.
- Add the `packageScripts` option: `false` leaves scripts to `package.json`, a list or `prepend`, `append` and `exclude` adjust the managed names, an appended name running `engrenage <name>` (284d2fe41)
- Add the `package.scripts` slot, through which an extension contributes the commands a package script runs (284d2fe41)
- Remove the scripts step from `engrenage init`, whose sync now writes them (284d2fe41)
- Change! sync to write `"<name>": "engrenage run <name>"` for each scripts program, so `pnpm <name>` runs it, and to remove it with its program (df246cca8)
  - Migrate: rename each program sharing its name with a script an installed tool contributes.
- Change! sync to throw for a managed script named after a pnpm install lifecycle script, or after a pnpm builtin or alias that `pnpm <name>` runs instead of a program or appended script (df246cca8)
  - Migrate: rename each program or appended name sync refuses.
- Add script sets to the `package.scripts` slot, through which an extension contributes scripts known only at sync time, each run as `pnpm <name>` (df246cca8)
- Add the `ScriptSet`, `ResolveScriptSet` and `SetScript` types to the extensions entry, for an extension typing the script sets it contributes (df246cca8)

### Patch Changes

- Fix `planning issue check` and `planning walk check` calling an issue ready while its ancestors would refuse its dispatch, such as its direct parent's open Planning or Questions (523a0818d)
- Change linked runs to block only on a checkout build older than the sources committed at its HEAD, or built from uncommitted changes to its sources, naming the build's commit and HEAD; edits left uncommitted after the build no longer block (e402c98ca)
- Fix a command whose options read the config, such as `engrenage sync`, crashing with "Commands run only within runProgram" on a blocked linked checkout instead of reporting the stale build (e402c98ca)
- Remove the `build.sourceExports` option and the `source` export condition it added to the package manifest (e402c98ca)

## 0.27.1

### Patch Changes

- Add the optional `exclusive: true` field of a `gate.steps` entry, running the step alone once the other steps of its phase have settled (b2120d5a6)
- Change the gate to run Vitest alone after its other checks, so a test's timeouts no longer depend on the checks running beside it (b2120d5a6)
- Change the instruction-writing skill to have writers read whole each instruction file they edit, review or audit, and each file it includes (0835514db)
- Change the shipped agent instructions to state enumerations and examples as the principles they stand for (0835514db)
- Change the merger agent to find code to shorten with low-threshold clone detection, run before and after its reductions (afb472ef4)
- Change the merger agent to keep the `utils` modules it extracts to in its own repository, recording logic an upstream library could provide as a missing capability (afb472ef4)
- Change autonomous walks to have debugger leaves commit their own fix, as worker leaves do (afb472ef4)
- Change agents consuming a report file to delete it once handled (afb472ef4)

## 0.27.0

### Minor Changes

- Add! the `factories` role, read from `factories` directories: effectful instance factories, each call returning a new instance whose methods share state, implementing an `apis/` interface (1e780960a)
  - Migrate: Move each `create…` function in `operations/` returning an instance whose methods share state into `factories/` when lint ranks it above `confined`, otherwise into `utils/`, updating its imports.
- Add the `services` role, read from `services` directories: modules each exporting one instance that keeps state for its runtime's lifetime (dfa3fff5f)
- Add the `stateful` role option, letting a role's modules keep state across calls of their exports (dfa3fff5f)
- Change! lint to report a module writing its module-level state once its exports are invoked, memo caches included, in every role but a `stateful` one; state a module builds while it evaluates still passes (dfa3fff5f)
  - Migrate:
    1. Move each module-level instance keeping state across calls into a `services/` directory, updating its imports.
    2. Hold each module-level memo cache through a helper such as `memoize` or `cache` from `@auaust/toolkit/function`, or move it into `services/`.
- Change! lint to charge a call mutating a built-in `Array`, `Map`, `Set`, `WeakMap` or `WeakSet` in place as a write of the state holding it (dfa3fff5f)
  - Migrate: Move each such call on a value its caller passes out of `pure` and `printing` roles.
- Change the `testsetup` role to be `stateful`, so its hooks share state across the tests they run around (dfa3fff5f)
- Change! the `testutils` role to `testhelpers`, read from `helpers` directories under the tests environment, no longer from `testutils` or `utils` (ee20e0d27)
  - Migrate:
    1. Rename each `testutils/` and `utils/` directory under your tests to `helpers/`, updating its imports.
    2. Replace the `testutils` preset and role name with `testhelpers` in your config and metafiles.
- Change! the `fixtures` role to `testfixtures`, still read from `fixtures` directories (ee20e0d27)
  - Migrate: Replace the `fixtures` preset and role name with `testfixtures` in your config and metafiles.
- Add! the `testdoubles` role, read from `doubles` directories under the tests environment: stub, fake and spy factories, each building its double on call and holding no module-level state shared between tests (ee20e0d27)
  - Migrate: Move each stub, fake and spy factory from your test helpers into a `doubles/` directory, updating its imports.
- Change! a role declaring `aliases` to be read only from them, no longer also from its name (ee20e0d27)
  - Migrate: In each role declaring `aliases`, list the role's name among them to keep reading directories named after it.

### Patch Changes

- Add a `--min-tokens <count>` option to `engrenage jscpd:new`, listing the clones added since the ref down to that many tokens; without it, detection keeps jscpd's default threshold (9349b57b2)
- Change duplicate detection to report renamed clones, clones merged across small gaps and near-miss functions alongside exact clones, in the gate's clone warnings, `engrenage jscpd:new` and `engrenage jscpd` (dd5d6daaf)
- Add the clone's kind to each clone `engrenage jscpd:new` lists (dd5d6daaf)
- Add `--no-renamed`, `--no-gap` and `--no-ast` options to `engrenage jscpd:new`, each leaving out one of those detections (dd5d6daaf)
- Fix the CLI's error output and `describeError` printing a thrown value or cause that is neither an error nor a string, such as the data a toolkit `fail` passes as its cause, as `[object Object]`: it now prints the value inspected on one line (cf4ae335a)
- Fix a thrown value other than an error or a string printing as `[object Object]` in the messages engrenage and metalbrain report, such as sync, gate, issue and hook failures: they now show its fields (312a3aa9f)
- Change the merger agent to run at `standard` thoroughness by default (6f2c56a99)
- Change the merger agent to also shorten the code its range landed, extracting generic logic into `utils` modules wherever they sit (6f2c56a99)
- Change workers in autonomous walks to commit their own leaf's work, closing its issue (6f2c56a99)

## 0.26.0

### Minor Changes

- Add the `batiment` field to extensions, referencing the package's batiment language extension, whose `languages` register whether the extension is active or not (97a669185)
- Change! Extensions register languages through their `batiment` language extension instead of the `languages` slot (97a669185)
  - Migrate: Move each entry of your extension's `contributes.languages` to `batiment: { name, contributes: { languages } }`.
- Change aliases to target every module language an environment selects instead of TypeScript alone (97a669185)
- Change `metalbrain debt` to list `@debt` markers from the comments of every registered language, in each file Git does not ignore (5e9eaba92)
- Add the `python` language, with its comment syntax (5e9eaba92)
- Remove! the `list` option of the `auaust/debt-markers` rule and the `DebtMarker` type of `@auaust/engrenage/eslint` (5e9eaba92)
  - Migrate: Run `pnpm metalbrain debt` to list debt markers, reading `--output json` for each marker's file, line, column and statement.
- Change the `liquid` language and its comment syntax to register in every scope, not only where the `shopify-theme` preset is active (5e9eaba92)
- Add the `languages.comments` slot, holding each registered language's comment syntax by its language name (a21ac4f96)
- Change! Synced blocks write their markers in the comment syntax of their file's language, replacing the `blocks.syntaxes` slot (a21ac4f96)
  - Migrate: Contribute each entry of `blocks.syntaxes` to `languages.comments` as its language's `lineComment` or `blockComment`, registering the language through your extension's `batiment` field when no extension does.
- Add the `css`, `markdown`, `yaml`, `ignore` and `gitattributes` languages, with their comment syntax (a21ac4f96)
- Add the `vscode.integrations` slot, through which an extension contributes a tool's VS Code settings and recommended extensions, applied while the extension is active (efd5688b7)
- Change! the `Integration` type of `@auaust/engrenage/vscode` to `IntegrationEntry`, the `vscode.integrations` entry (efd5688b7)
  - Migrate: import `IntegrationEntry` instead of `Integration`.
- Add the `IntegrationEntry`, `SettingsResolver`, `Setting`, `Settings`, `CommentSyntaxEntry`, `ToolchainEntry` and `ToolchainNeed` types to `@auaust/engrenage/extensions` (efd5688b7)

### Patch Changes

- Add duplicate code detection to the files of each `foreign` namespace written in a language it selects, leaving out files Git ignores and uncommitted resources such as `.venv` and `__pycache__` (ce2498972)
- Add the `foreign` environment preset and namespace kind: an `environments` registration of that preset places a top-level namespace named after it, mapped with its purpose and passed over by every JavaScript and TypeScript check, such as `environments: { fonts: { preset: "foreign", languages: ["python"], dirs: ["fonts"] } }` (4ef7fea37)
- Add the `purpose` and `debt` options of an `environments` registration, stating those of the top-level namespace it places, which its `.namespace.json` overrides (4ef7fea37)
- Add the `namespace` field of an environment preset, naming the namespace kind of the top-level namespace each `environments` registration of it places (4ef7fea37)
- Fix `.prettierignore` and `.gitignore` listing ignored paths inside a directory a resource's `<dir>/**` glob already ignores (4ef7fea37)
- Add `pnpm engrenage uv`, running uv with its arguments as given from the directory it is invoked in, available while an environment selects `python` (de06fb5bb)
- Add a project map rule per `foreign` namespace, naming its languages, the engrenage commands running its tools with the need each serves, and the directories they run from (de06fb5bb)
- Add the ignoring of `.venv` and `__pycache__` directories within each `foreign` namespace selecting `python`, through `.gitignore`'s `project` block (de06fb5bb)
- Add the `languages.toolchains` slot, through which an extension lists the engrenage command running a tool of a language and the need it serves (de06fb5bb)
- Add the `{ language }` extension activation, active while an active environment selects that language (de06fb5bb)
- Add `pnpm engrenage pytest`, running the Python project's pytest through uv with its arguments as given, available while an environment selects `python`; it fails naming `pnpm engrenage uv add --dev pytest` when the project's dependencies lack pytest, and when they lock pytest below 9, which ignores `pytest.toml` (b003aa156)
- Add the `pytest` sync target, writing `pytest.toml` in each directory of a `foreign` environment selecting `python`, its `[pytest]` table from engrenage's defaults, which turn on `strict`, merged with the new `pytest` config key (b003aa156)
- Add the `pytest` gate step for every committer, running in whole the tests of each Python directory holding a changed or removed Python file, a directory without tests passing, and failing on a pytest locked below 9; `gate --all` runs every Python directory's tests (b003aa156)
- Add pytest's `.pytest_cache` directories to the ignored files of each Python directory (b003aa156)
- Add the `pytest pyproject` sync check, failing while a Python directory's `pyproject.toml` holds a `[tool.pytest]` or `[tool.pytest.ini_options]` table, which the synced `pytest.toml` makes pytest ignore (b003aa156)
- Add the `ruff.ignores` slot, through which an extension has each synced `ruff.toml` ignore Ruff rules on the files its tool's convention governs, under `[lint.per-file-ignores]` beneath the `ruff` config key (94fbd1343)
- Add the `PerFileIgnoreEntry` and `IgnoredFilesResolver` types to `@auaust/engrenage/extensions` (94fbd1343)
- Change the synced `ruff.toml` to ignore `S101`, `PLR2004`, `INP001` and the missing-docstring rules `D100` to `D107` on the test modules pytest collects, from its `python_files` option, and on `conftest.py`, so pytest tests pass Ruff's defaults (94fbd1343)
- Add `pnpm engrenage ruff`, running the Python project's Ruff through uv with its arguments as given, available while an environment selects `python`; it fails naming `pnpm engrenage uv add --dev ruff` when the project's dependencies lack Ruff (1347570f3)
- Add the `ruff` sync target, writing `ruff.toml` in each directory of a `foreign` environment selecting `python` from engrenage's defaults, which select every lint rule but those conflicting with Ruff's formatter and the copyright notice `CPY001`, merged with the new `ruff` config key (1347570f3)
- Add the `ruff` gate step for every committer, fixing then formatting the changed Python files and failing on the diagnostics left; `gate --all` checks every Python directory without writing (1347570f3)
- Add the ignoring of `.ruff_cache` within each `foreign` environment selecting `python`, and VS Code's formatting of Python files with Ruff's extension, which it recommends (1347570f3)
- Add the `ruff pyproject` sync check, failing while a Python directory's `pyproject.toml` holds a `[tool.ruff]` table, which the synced `ruff.toml` makes Ruff ignore (1347570f3)
- Add `pnpm engrenage ty`, running the Python project's ty through uv with its arguments as given, available while an environment selects `python`; it fails naming `pnpm engrenage uv add --dev ty` when the project's dependencies lack ty (75629a8fa)
- Add the `ty` sync target, writing `ty.toml` in each directory of a `foreign` environment selecting `python` from engrenage's defaults, which set every rule to `error`, merged with the new `ty` config key (75629a8fa)
- Add the `ty` gate step for every committer, type-checking in whole each Python directory holding a changed or removed Python file; `gate --all` checks every Python directory (75629a8fa)
- Add VS Code's recommendation of ty's extension, with Pylance's type checking off (75629a8fa)
- Add the `ty pyproject` sync check, failing while a Python directory's `pyproject.toml` holds a `[tool.ty]` table, which the synced `ty.toml` makes ty ignore (75629a8fa)

## 0.25.0

### Minor Changes

- Change! The lazily computed members of resolved config sections, such as `git.gitignore`, `typescript.tsconfig` and an environment tsconfig's `path`, are non-enumerable, as class getters (3ed09ed5a)
  - Migrate: Read these members by name instead of enumerating them with `Object.keys` or a spread.

### Patch Changes

- Fix every run crashing in a project recording links when tsdown is not installed (a1d9e1602)
- Add a `--to` option to `engrenage migrations`, printing the notes up to a version before the installed one (b702ef9a6)
- Fix sync, its check and the gate failing on a pnpm 12 lockfile holding several YAML documents (7312c3d87)
- Fix `engrenage sync` keeping in `.engrenage/sync.json` the compiler options it recorded for a tsconfig it no longer writes, such as a root `tsconfig.<environment>.json` before 0.23.0 (ba8c96f43)

## 0.24.1

### Patch Changes

- Change the generated entry of a domain without `index.ts` to re-export the barrel of each role with `index` in that domain, such as `export type * from "#modules/d/types"`, instead of listing the role's modules one by one (8603479ba)

## 0.24.0

### Minor Changes

- Add **Leads** to plans, segments and tasks in `metalbrain planning issue check`, for observations kept apart from **Facts** (acbc73591)
- Change problems to accept **Leads** beside **Fix** and on a parent, a problem without **Fix** still going to a debugger (acbc73591)
- Change! **Leads** to come right after **Facts** and to hold entries as **Facts** does (acbc73591)
  - Migrate: run `metalbrain planning issue check` on the open issues `metalbrain planning issue search` lists; in each it flags, move **Leads** right after **Facts** and rewrite its prose as list items
- Add tables as entries in **Facts**, **Leads** and **Decisions** (acbc73591)
- Add a repeatable `--leads` field to backlog and discarded log entries, shown, searched and capped like `--facts` (acbc73591)
- Change the agent instructions' facts to statements that hold without a commit, date or session, a statement needing one being a lead (acbc73591)
- Add leads to the agent instructions: observations or marked suspicions to check or weigh, never binding, written beside facts in issues, backlog entries and discarded solutions, and read beside facts by workers, planners, consultants and curation (acbc73591)
- Change issues to hold code state the work is about or acts on under **Context**, and code state beside the work or supporting it under **Leads**; the `metalbrain planning issue check` message for **Steps** says so (acbc73591)
- Add! a Definitions section to the shared agent instructions, giving each special-meaning term one meaning that the other sections and skills refer to (c9ae80013)
  - Migrate: add `<!-- @reference @auaust/engrenage/metalbrain/sections/definitions.md -->` after the Compass block of `AGENTS.md`, followed by `<!-- @end -->` when project prose follows it
- Change handoffs to resume prompts deferred to a later session, written to files under `.ai/handoffs/` that the session taking one over deletes, holding the session's findings: those done or handled as gists with pointers, those leaving work open with the work they need (c9ae80013)
- Change split handoffs to one file per role holding work, `<topic>-<role>.md`, each carrying what that role can handle and the gists of handled findings bearing on its work, and a file for what fits no role only when something does (c9ae80013)
- Add resume prompts, the chat text the user sends after compacting a session (c9ae80013)
- Change the decision protocol to name the scope a role weighs choices in its picture, keeping context for what a session has loaded (c9ae80013)
- Change the issues rule's Outcome section to Applying, keeping outcome for the end state a change delivers (c9ae80013)
- Add to the Analysis section looking for a design's established shape before designing it, and one form per kind of data (c9ae80013)
- Add to the instruction-writing skill handing rare cases to tool checks and generalising step-by-step paths into principles (c9ae80013)

### Patch Changes

- Fix `engrenage migrations` silently omitting releases outside the change line format: a release in the requested range holding text but no change line fails, naming the release and the changelog (b42222e17)
- Add a "consider" line to `engrenage` and `metalbrain` commands whose help gains from it, stating the scenario where the command helps or its impact (376884538)
- Add an optional `consider` to nexus's `command` and `forwardingCommand`, printed by help in every output scenario (376884538)
- Add `plumbing` to nexus's `command`, `forwardingCommand`, `commandMount` and `directorySource`, marking commands that serve other programs, and the commands below them (376884538)
- Change help to leave plumbing commands out of its listing, `metalbrain hook` and project scripts included; the `--plumbing` run option lists them, and a plumbing command's own `--help` still prints it (376884538)
- Fix the first sync after an upgrade printing no migration notes when the project has no migration record, reading the former version from the committed lockfile (42715c514)
- Remove the Steps migration from the agent instructions: the planning skill's Steps sweep, the consultant's sweep mode and the shared conversion steps; `metalbrain planning issue check` names the conversion of an issue still holding **Steps**, and the walker sends it to the consultant as any other check finding (571909584)
- Change the merging skill's review to one principle: judge the landed range as one diff by the review criteria, starting from the full gate and new clones (571909584)
- Change the agent instructions to take each command's arguments and options from `engrenage --help` and `metalbrain --help`, in place of the signatures they repeated (571909584)
- Change the request analysis to read a request by its intent over the literal sense of its words (98257105f)
- Change the request analysis to deliver only what a request asks, building and trialling nothing for one asking only for a weighing or a text (98257105f)
- Change the request analysis to search past the loaded context for what already provides or decides the ideal (98257105f)
- Change the shape skill to read the analysis and request-analysis files before handling the first request (98257105f)
- Fix `engrenage link` and `engrenage link --remove` failing when the linked checkout's build is stale, unrecorded or missing an executable: they run in the installed package (14339998b)
- Fix `engrenage link --remove` restoring the installed package a former install put in place, instead of the one the latest install did (14339998b)
- Change the error any other command reports on such a linked checkout to name `engrenage link --remove` beside the build to run, without a stack trace (14339998b)
- Fix the VS Code schema paths sync writes depending on the install layout: they point through `./node_modules/@auaust/engrenage`, the same installed, linked or after a peer bump (fb23146f5)

## 0.23.0

### Minor Changes

- Add the `@auaust/engrenage/changesets/changelog` changelog formatter, rendering one line per change ending with its short commit hash, its `Migrate:` note nested under it, with no network access or token (681ef8955)
- Change! the `changelog` of `.changeset/config.json` to that formatter in `engrenage sync` where it names `@changesets/cli/changelog`, `@changesets/changelog-github` or nothing (681ef8955)
  - Migrate:
    1. Rewrite each pending `.changeset/*.md` summary as `- <Verb> <change>` lines, which `changeset version` now requires
    2. Rewrite each `CHANGELOG.md` by judgment, whatever its former format: one `- <Verb>[!] <change> (<hash>)` line per change, `!` on each break, a `Migrate:` note where consumers must act
    3. Remove `@changesets/changelog-github` from the dependencies
- Remove! the `renamed` and `removed` options of `declareObject` from `@auaust/engrenage/extensions` (83c9d8b1c)
- Remove the config errors naming the replacement of a renamed or removed key, such as `agents.budgets`, `github.protocol` or `presets`: such a key fails as an unknown key (83c9d8b1c)
- Remove the config error naming the removal of Codex support for `codex` in `agents.preferred` and `agents.codexHooks` (83c9d8b1c)
- Change! each environment's tsconfig to `tsconfig.json` in its first directory, and the tests dist variant to `tsconfig.dist.json` beside it, instead of a root `tsconfig.<environment>.json` with stubs (f7d53fb15)
  - Migrate: delete each root `tsconfig.<environment>.json`, each stub the `tsconfig#stubs` key of `.engrenage/sync.json` lists that sync no longer writes, and that key
- Change `rootDir` in environment tsconfigs below the scope root to the scope root (f7d53fb15)
- Change `include` and `exclude` globs to be relative to the environment tsconfig, so globs set in `tsconfig.include` or `tsconfig.exclude` options follow its new directory (f7d53fb15)
- Remove! the moves on sync of skill directories, agent files and rule files under former names, and `formerly` from rule and skill entries (ed371cd6b)
- Remove! the rewrite on sync of `@reference` markers naming the former `agents/<kind>/` and `extensions/<name>/agents/<kind>/` fragment locations, the warning on snippets at those locations, and `migrateInstructionLocations`, `listFormerReferences` and `relocateInstructionReference` from `@auaust/engrenage/future/metalbrain/instructions` (ed371cd6b)
- Remove! the deletion on sync of the retired `instructions` rule's blocks, and `retiredRules` from `@auaust/engrenage/future/metalbrain/instructions/constants` (ed371cd6b)
- Remove! the move on sync of `.engrenage/word-budgets.json` to `.engrenage/word-caps.json`, and `formerWordCapsFile` from `@auaust/engrenage/metalbrain/claude/constants` (ed371cd6b)
- Remove! the conversion on sync of legacy `.ai/backlog/<category>.md` categories, the deletion of `.ai/backlog/index.md`, `migrateBacklogCategories` from `@auaust/engrenage/future/metalbrain/backlog`, and `legacyBacklogIndex` and `legacyBacklogExtension` from `@auaust/engrenage/future/metalbrain/backlog/constants` (b3c251a0a)
- Remove! the refusal of `metalbrain backlog create` to take a name a legacy `.md` category holds (b3c251a0a)
- Remove! the migration on sync of `.ai/friction.md` and `.ai/discarded.md` to YAML, and their union merge and Prettier ignore lines in the synced `.gitattributes` and `.prettierignore` (b3c251a0a)
- Remove! the rename on sync of `YYMMDD-xxxx` entry IDs, the `created` times sync backfilled from them, `.ai/renamed-ids.yml` and `renamedRecordIdsFile` from `@auaust/engrenage/future/metalbrain/records/constants` (b3c251a0a)
- Remove! the resolution of `YYMMDD-xxxx` entry IDs passed to metalbrain commands, and the line naming their new ID (b3c251a0a)
- Change! `updateRecord` from `@auaust/engrenage/future/metalbrain/records` to return nothing, and `moveRecord` to return no `id` (b3c251a0a)
- Remove! the deletion on sync of the Codex files releases before 0.18.0 generated, and `formerCodexFiles` from `@auaust/engrenage/future/metalbrain/runtimes/constants` (cac66139a)
- Remove! the deletion on sync of hook entries running `engrenage-hook claude` or `engrenage agents claude hook`, and both from `claudeHookMarkers` (cac66139a)
- Remove! the reading of run records and running markers written before 0.18.0 from agent stats, those holding a `budget` entry, a single `model` and `tokens`, or a bare role (cac66139a)
- Remove! the `prettier` sync target, which pointed a `package.json` `prettier` key naming `@auaust/engrenage/prettier` to `@auaust/engrenage/prettier/config` (04b2f03fc)
- Remove! the reading of the unquoted external write notice of issues published before 0.18.0 (04b2f03fc)

### Patch Changes

- Fix generated barrels to follow the natural order `auaust/sort-exports` checks, so a module such as `atan2.ts` comes before `atan.ts` and lint accepts the barrel (cb03731d1)
- Fix `auaust/import-effect-hints` charging a read of a callable global or imported member, such as `const random = Math.random`, as invoking it instead of as passing it uninvoked (a00d6c5d2)
- Add the `@changesets` agent instruction block, rendering the changelog verbs with their meanings and the bump levels with when each applies, where `@changesets/cli` is installed (0455968e1)
- Add the `@auaust/engrenage/changesets/changelog/constants` entry, exporting the changelog verbs as `changeVerbs` (0455968e1)
- Add `bumpLevels` to `@auaust/engrenage/changesets/constants` (0455968e1)
- Add the `changesets` gate step, failing a changeset whose summary breaks the changeset format or whose bumps disagree with its `!` lines, where `@changesets/cli` is installed (7433276b1)
- Add `stableVersion` and `breakingBumps` to `@auaust/engrenage/changesets/constants`, the `@changesets` block rendering the bump each breaking change takes from them (7433276b1)
- Add `migrationCaps` to `@auaust/engrenage/changesets/changelog/constants` (7433276b1)
- Change the `changesets` rule to state the changeset format, the conventions not checked by tools and when a change takes a `Migrate:` note, rendered only where `@changesets/cli` is installed (1b48644ec)
- Change the `changesets` rule to load only for files under `.changeset/`, the Environment section having agents read it before adding a changeset (1b48644ec)
- Fix sync failing on the `changesets` rule in a project without `@changesets/cli` (1b48644ec)
- Add to the `@changesets` block the tie between `<Verb>!` lines and the breaking bump, and the caps of a `Migrate:` note (1b48644ec)
- Change the shared design criteria to keep code moving consumers off a former release only when cheap, contained and worth more than a migration note (1b48644ec)
- Add to the Environment section applying the migration notes `engrenage migrations` prints after upgrading a package (1b48644ec)
- Change `engrenage eslint`, `eslint:fix`, `eslint:suppress` and the gate to lint each environment's files in an ESLint process of its own, one after another, so peak memory is that of the largest environment (e2b143183)
- Change `engrenage eslint` to run from the project root, resolving its paths from the directory it is invoked in (e2b143183)
- Fix type-aware lint building a second TypeScript program per tsconfig in CLI and CI runs of a project with several environments, keeping it on typescript-eslint's project service so it stays within a CI runner's default Node heap (74e505ecf)
- Add `engrenage migrations [<package>] [--from <version>]`, printing each breaking change and `Migrate:` note of the package's installed changelog after `--from` up to its installed version, newest first, `--from` defaulting to the version sync last upgraded the package from (1c3b8634d)
- Add the `migrations` sync target, printing the migration notes of an upgraded `@auaust/engrenage` once and recording its installed and former versions in the committed `.engrenage/migrations.json`, with or without `@changesets/cli` (1c3b8634d)
- Change test files to take no role, so a tests directory mirroring a role directory gets no barrel or alias for its tests and lint checks them against no role contract (2855451db)

## 0.22.4

### Patch Changes

- Add `--since <when>` and `--until <when>` to every metalbrain `list` and `search` command, keeping entries created at or after, or at or before, a duration back from now or an ISO 8601 date or date-time (6c96561d0)

## 0.22.3

### Patch Changes

- Add the files of discovered roles to the `files.discovered` scope, listed where the structure walk classifies them, opt-in roles a namespace enables included (512817f9f)
- Change the `auaust/index-declarations` and `auaust/import-effects` messages to point code consumers run by importing it to an effectful-evaluation role exposed through `src.exports` as a package subpath (d479be50a)

## 0.22.2

### Patch Changes

- Change linting to apply to each file the opt-in roles its enclosing namespaces enable, as the structure map classifies it (1c1a1429e)
- Add `rolesIn` to each namespace structure, exposing the roles classifying each walked directory (1c1a1429e)
- Change the `shopify-app` preset to treat as generated the `shopify.d.ts` the Shopify CLI writes anywhere in an extension, such as `src/shopify.d.ts` beside the tsconfig stub sync writes there (44f6a2819)

## 0.22.1

### Patch Changes

- Add `qualified` to a namespace directory's `.namespace.json`, addressing everything it holds under its directory name in aliases, domain identities, config keys and export subpaths (901775386)
- Add the `qualified-address-collision` failure when a member of another directory is addressed like a qualified directory (901775386)
- Change entry reference comparison to compare namespaces as well as domains (901775386)
- Add the `shared-structure-path` failure when unqualified directories of one namespace hold a root role directory or any other top-level directory of the same name (529848c28)
- Change alias resolution to fail with the structure's `shared-structure-path` and `qualified-address-collision` diagnostics instead of a raw alias collision (529848c28)
- Change the import cycle search and the alias listing of `batiment map` to be skipped while the structure holds such a collision (529848c28)
- Change alias resolution to fail naming both files, and pointing to `qualified`, when unqualified directories of one namespace hold root files of the same alias stem (529848c28)

## 0.22.0

### Minor Changes

- Add an exact `#` subpath import, generated for each domain index and each role barrel the `index` role option generates, `"#tools/typescript": "./src/tools/typescript/index.ts"`, beside the pattern imports (3c875657c)
- Add the `auaust/import-extensions` rewrite, autofixed, of a `#…/index.ts` specifier that has an exact subpath import to that import, `#tools/typescript` (3c875657c)
- Change `#` specifier resolution to try exact subpath imports before patterns, as Node does (3c875657c)
- Add an exact `#` subpath import without extension, generated for each file whose name a file role fixes below a namespace's top-level directories, such as `constants.ts`, `extension.ts`, `executable.ts`, `program.ts` or a `define<Domain>Config.ts` definer: `"#tools/typescript/constants": "./src/tools/typescript/constants.ts"` (4941b9539)
- Add the `auaust/import-extensions` rewrite, autofixed, of a specifier naming such a file with its extension, `#tools/typescript/constants.ts`, to its exact subpath import (4941b9539)
- Add a generated type-only barrel in each `types`, `ports` and `apis` role directory, `src/types/index.ts` included, importable through its exact `#` subpath import, `#tools/typescript/types` or `#types` (b188c908d)
- Change a role's barrel to re-export its subdirectory barrels as a namespace only when the role declares `categories`, otherwise flat, `export type` in a type-only role (b188c908d)
- Change a `@barrel <role>` block to hold one re-export of the role's own barrel when its directory holds one (b188c908d)
- Add the `auaust/import-type-barrels` lint rule, autofixed, rewriting an import of a module in a type-only role's directory or its subdirectories to that role's barrel, outside the directory, so `import-x/no-duplicates` merges them (b188c908d)

## 0.21.0

### Minor Changes

- Change each generated `#` directory alias to map to its directory, `"#ui/*": "./admin/ui/*"`, and each file alias to its file, without `types`, `engrenage` or extensionless `default` targets, so Node and bundlers setting no custom condition resolve them (3ea1c8e2d)
- Change! `#` specifiers to name their module's file with its extension, `#ui/components/FileRouter.tsx`, required through the `auaust/import-extensions` lint rule and its autofix (3ea1c8e2d)
  - Migrate: add the extension by hand to `#` specifiers in modules `eslint:fix` loads itself, such as the engrenage config, and in outside code, such as the `package.json` `prettier` field
- Add `allowImportingTsExtensions` and `noEmit` to the base tsconfig (3ea1c8e2d)
- Change engrenage's programs, scripts and executables to stop resolving under the `engrenage` condition, which generated `#` aliases no longer set, so `node -C engrenage` no longer changes resolution (ab72a4709)
- Remove `nodeCondition` from `@auaust/engrenage/constants` (ab72a4709)
- Remove the `conditions` option of `directorySource` (ab72a4709)

### Patch Changes

- Add a `tsconfig.json` in each directory an environment is placed on below a scope root, extending that environment's tsconfig, so tools reading only the nearest `tsconfig.json`, such as esbuild, apply its settings (1c932ac24)
- Change a published package's `files` to leave those `tsconfig.json` files out (1c932ac24)

## 0.20.1

### Patch Changes

- Change record details for people to print as an aligned field body: content wrapped to the terminal, then sites joined per file and one dated line folding `created` and taps (579af8115)
- Change human output to show times relative then dated, backtick spans in the accent color and item titles in bold (579af8115)
- Add field bodies, `time` spans and their helpers to the reports surface (579af8115)
- Add `--full` to `metalbrain backlog list` and each log's `list`, printing the listed entries as `show` prints them (7d0a71f24)
- Change human trees to deepen by two columns per level (7d0a71f24)
- Change human tree branches to draw without rules, each heading's and record ID's children aligned under its text (7d0a71f24)
- Change `--help` for people to print as a tree: each command's usage, then its arguments and options as aligned fields with wrapped descriptions and dim qualifiers (5f9032b5c)
- Change a command's help to fold the run options to one line, listing them in full with the usage legend at the program's root (5f9032b5c)
- Change human output to inset by one space and frame with a blank line before and after (234dd6342)
- Change titles and tree group headings in human output to paint as bold badges on a colored background (234dd6342)
- Change tree group headings in human output to stand apart by gap lines (234dd6342)
- Change human trees to branch every level, record IDs drawn as gray badges (234dd6342)
- Add the optional `heading` flag and `tag` identifier to `TreeNode` and the optional `finish` method to `Printer` (234dd6342)
- Change JSON output to report record kinds and categories as heading nodes without a trailing colon, and record IDs as node tags apart from their text (234dd6342)
- Fix run options given after `--help` or `--version`, such as `--output`, going unapplied (f0ca6c320)

## 0.20.0

### Minor Changes

- Change command option values to be keyed by their names in camelCase, `--duplicate-of` as `duplicateOf` (e52f45c31)
- Change backlog sites to accept directories, `<path>:<start>-<end>` ranges, issues and whole repositories, storing issues as `<owner>/<repo>#<n>` (e52f45c31)
- Change `metalbrain backlog list` to accept its category, and `metalbrain backlog add` its category and title, as arguments or options (e52f45c31)
- Change the error for a value following a list option's value to name the flag to repeat (e52f45c31)
- Change a gate step's changes to reach its `GateRun` as one `GateChanges` value, `{ files, removed }`, exported from `@auaust/engrenage/extensions` (25775b08b)
- Change the gate to show again the warnings of the passing gate run whose stamp a later run reuses (25775b08b)
- Change the `debug` config key to apply from the run's first config load, so `debug: true` also prints info reports and the run's timings, not only a failure's stack (c8fdad1a2)
- Change the CLI to resolve the config once per run, every command of a chain and the failure report reading it (c8fdad1a2)
- Add `run` to the run context, shared by every invocation of a chain, holding the run's reporter, `enableDebug` and `read`, which holds each `RunSlot`'s value once per run (c8fdad1a2)
- Change `RunSettings.resolveDebug` to receive the run context and settle the level through `run.enableDebug` instead of returning it (c8fdad1a2)
- Change `engrenage vitest`, `vitest:watch`, `vitest:dist` and the gate's Vitest check to stop adding `--typecheck`, leaving type errors to `engrenage typecheck` (48cf2df34)
- Add a warning in `engrenage typecheck` and the gate when no check types the tests environment's files (48cf2df34)

### Patch Changes

- Fix the stale-barrel error naming the first line naming a module of that name instead of the line listing the missing module (7169293c1)
- Change the loaders and layers failing on one cause, an invalid config included, to report in one warning naming each (7169293c1)
- Change the extensions and scripts loaders to name themselves in their errors, and add a `label` to command loaders, naming them (7169293c1)
- Change a command to print its help when one of its layers fails, warning for that layer (7169293c1)
- Add a failure on a run option given twice in one invocation with different values (7169293c1)
- Change `metalbrain planning issue check` and `publish` to accept a draft as `<slug>`, `new-<slug>` or `#{new-<slug>}` (3b2e39b5c)
- Change `metalbrain planning issue create` to refuse a slug made only of digits (3b2e39b5c)
- Change `metalbrain planning issue read --comments` to print the issue's gist before its comments (3b2e39b5c)
- Change `publish` to judge **Provides** lines against the local drafts `check` reads (3b2e39b5c)
- Change `check` and `publish` to skip **Provides** lines whose plan is not local, printing an info line naming the issue it is above (3b2e39b5c)
- Change `metalbrain show` to print the entries it finds and list the IDs naming no open entry, without failing (3a97ed303)
- Add `tap` and `merge` to the `pending` log (3a97ed303)
- Add `<log> update <id> --unset <field>`, removing optional log fields (3a97ed303)
- Change the error for an unknown command to name it before the options following it (3a97ed303)
- Change agent run recording to keep runs whose thoroughness state file is unreadable, warning with the file in `metalbrain agents stats` (3a97ed303)
- Change human output to inset by two spaces and frame with a blank line before and after (234dd6342)
- Change titles and tree group headings in human output to paint as bold badges on a colored background (234dd6342)
- Change tree group headings in human output to stand apart by gap lines, each joined to its branch by a rule (234dd6342)
- Change human trees to branch every level, record IDs drawn as gray badges (234dd6342)
- Add the optional `heading` flag and `tag` identifier to `TreeNode` and the optional `finish` method to `Printer` (234dd6342)
- Change JSON output to report record kinds and categories as heading nodes without a trailing colon, and record IDs as node tags apart from their text (234dd6342)
- Change tool commands to resolve the paths, directories and globs given to them from the directory the command was invoked from, a package script's included (038a3e2c3)
- Change `eslint:fix`, `prettier` and `prettier:check` to skip the paths that match no file (038a3e2c3)
- Change a command group's own option given before its subcommand to fail instead of being ignored (038a3e2c3)
- Change `engrenage vitest`, `vitest:watch`, `vitest:coverage` and `vitest:dist` to show every test's console output unless `--silent` is given (18054bb6f)

## 0.19.0

### Minor Changes

- Change a plan's re-split log to live in one comment on the plan, which each publish extends, instead of its **Re-split log** section (c07023a21)
- Add a record of each publish of a plan from another repository in the plan's external-write log comment (c07023a21)
- Add `planning issue read <plan> <log>`, reading a planning log by name, and the list of a plan's logs in its gist (c07023a21)

### Patch Changes

- Change the check of a bypassed `gh api` issue or comment write to judge it against the issue contract and word caps when its text comes from `-f` or `-F` field values, `-F body=@<file>` included, refusing only `--input` and GraphQL text writes (294d29ef3)
- Change a write through a path-qualified `gh`, such as `/opt/homebrew/bin/gh`, to be judged as through `gh` (294d29ef3)
- Change the word caps to measure a body file's text instead of the command's (294d29ef3)
- Add `label` to each `GithubWrite`, naming its `gh` call (294d29ef3)
- Change the check of a bypassed issue write to read option values attached to their short flag, such as `-fbody=…`, `-XPATCH` or `-b"…"` (294d29ef3)
- Change each issue comment to be cached as a Markdown file of its own, named by its id, and `metalbrain planning issue read --comments` to print each comment's id and file (8da408af2)
- Add a Claude guard refusal of direct `gh` issue reads and writes, `gh api` and GraphQL forms included, naming the `metalbrain planning issue` command to use or that the user performs it (c904ee38e)
- Add the `METALBRAIN_ISSUE_BYPASS=<failed command>` prefix, letting a `gh` call past that refusal, still checking its body against the issue contract and word caps (c904ee38e)
- Change a `metalbrain planning issue` command failing on a GitHub request to name that escape (c904ee38e)
- Add `metalbrain planning issue read`, printing an issue's gist, named sections or comments from a local cache it refreshes with conditional requests (5d03f0008)
- Add `metalbrain planning issue search`, printing one line per issue a GitHub issue search matches, or per issue in a state, with its type, labels, parent and header gist (9a5b6bb85)
- Change the git and issue-drafts rules to name the `metalbrain planning issue` commands for every issue read, search, comment and close, in place of the `gh issue` forms the guard refuses (184a1b845)
- Change the instructions to state that `publish` keeps a plan's re-split and external-write logs in comments on the plan (184a1b845)
- Add `metalbrain planning issue read --tree`, reading an issue with its whole sub-issue tree (72f73b4e7)
- Add `metalbrain planning issue comment`, posting a comment on an issue or replacing one by its id (3d57cad5d)
- Add `metalbrain planning issue close`, closing an issue as completed, not planned or duplicate of a canonical issue, with an optional comment (3d57cad5d)
- Change `claim`, `release`, `publish`, `comment` and `close` to refresh the cached copy of each issue they write, and of each cached issue listing one (3d57cad5d)
- Add a refusal of agent Bash commands running `pkill` or `killall`, or `kill` on anything but single PIDs and jobs (0c538e055)

## 0.18.0

### Minor Changes

- Add the `agent` field to a skill's `agents.instructions` entry, declaring its subagent (3014b0bec)
- Change `metalbrain backlog add` to take the category and title as `--category` and `--title`, dropping the positional form (8bb783acb)
- Change `metalbrain backlog create` to take the category and purpose as `--category` and `--purpose`, dropping the positional form (8bb783acb)
- Change `metalbrain backlog move` to take the target category as `--category`, dropping the positional form (8bb783acb)
- Change `metalbrain backlog list` to take the category filter as `--category`, dropping the positional form (8bb783acb)
- Change! backlog categories to be stored as `.ai/backlog/<category>.yml` with a `YYMMDD-xxxx` ID per entry, sync converting legacy `.md` categories and rewriting their references in the agent records and instruction files (928a77333)
  - Migrate: rewrite each `.ai/backlog/<category>.md` as `.ai/backlog/<category>.yml` holding its `purpose` and its `entries` in the backlog schema, delete the `.md` file, and point the references to it in agent records and instruction files at the new entries
- Change the backlog index's category list to render from each category's `purpose` (928a77333)
- Change the `backlog-sites` sync check's name to `backlog`, now rejecting entries that break the backlog file schema, sites naming no file and entries over their word budget (928a77333)
- Remove the gate's warning on long backlog entries (928a77333)
- Add the attribution of runs from `Backlog:` brief lines carrying entry IDs (928a77333)
- Change `engrenage batiment map` to its own `batiment map` command, dropping `engrenage batiment` (0b98bf23b)
- Change `batiment` to run on nexus's own engine, resolving and validating each run before its action loads (de74536a1)
- Change `batiment --help` to print as the contract of every command, and its usage errors to print through the run's printer, without Commander's `error: ` prefix (de74536a1)
- Change debug to turn on for `metalbrain` with `METALBRAIN_DEBUG=1` and for `batiment` with `BATIMENT_DEBUG=1`, instead of `ENGRENAGE_DEBUG=1` (de74536a1)
- Change a program's debug variable to derive from its root command's name in upper case followed by `_DEBUG`, and drop `debugVariable` from `RunSettings` (de74536a1)
- Remove! Codex support: the `./agents/codex` export, its hooks, skills, profiles and init steps (6932a6f16)
  - Migrate: delete `AGENTS.override.md` while it holds the `@dispatch` block, the `.agents/skills` directories and `.codex/agents/*.toml` files engrenage generated, and the `.codex/hooks.json` entries running `engrenage-hook codex` or `engrenage agents codex hook`
- Change sync to delete the Codex files earlier releases generated, keeping the project's own `.codex/hooks.json` entries (6932a6f16)
- Remove! `codex` from `agents.preferred` and the `codexHooks` option, rejecting both with an error naming the removal (6932a6f16)
  - Migrate: drop `codex` from `agents.preferred` and remove `agents.codexHooks`
- Add `command`, `forwardingCommand`, `option` and `argument` to `future/nexus/cli`, declaring commands as composed values (4a34131c4)
- Change `createProgram` to accept a root command declaration (4a34131c4)
- Remove `defineForwardingCommand` in favour of `forwardingCommand` (4a34131c4)
- Change a command group under the `commands` layout to hold any module besides `index.ts`, `executable.ts` and its role directories, each holding a command, several or a group (af0345a1b)
- Remove the `commands` role preset from `@auaust/engrenage/roles` (af0345a1b)
- Change a group's `subcommands` to accept loaders: functions loading commands only when no earlier subcommand or loader provides the name looked up (6b486ed8b)
- Add `commandSource` to `future/nexus/cli`, for a loader to load commands yielding to earlier ones with `shadowable` (6b486ed8b)
- Change `--help`, bare `help`, a bare group and an unknown command to fail as a configuration error when two loaders or subcommands provide one name and the later is not shadowable, or one loader provides a name twice (6b486ed8b)
- Change `CommandTokens["route"]` to `candidate`, the name tokens may route to (6b486ed8b)
- Add source loading as its own timed run phase (6b486ed8b)
- Add! the `consultant` skill and agent, which the walker dispatches instead of a planner in consultant mode (98ec80b4e)
  - Migrate: in a project walking issues, add the skill with `metalbrain agents skills add consultant`
- Change an agent definition's `freshness` to `ceiling`, an absolute context size past which a resume is refused: 100k for the consultant and the merger, none for the planner (98ec80b4e)
- Change the directories of a namespace spanning several directories to be ordered by its config root `layers`, so a lower directory importing a higher one fails the boundary checks and peer directories follow the root `relation` (edcd0dcbe)
- Add the `unknown-directory-layer` failure on a root `layers` entry, other than `*`, naming none of the namespace's directories (edcd0dcbe)
- Change a later directory's root `entry.ts` to no longer reach a higher directory (edcd0dcbe)
- Add the `shared-structure-path` failure on a domain or sub-namespace path held in two directories of one namespace, naming both (d38936c62)
- Add the `nested-namespace-directory` failure on a namespace directory listed inside another of its directories with no other environment's placement between (d38936c62)
- Change the structure walk of a directory to stop at another environment's placement, so a namespace directory re-entered below it is its own directory node (d38936c62)
- Add `roles.enable` to a namespace's `.namespace.json`, enabling its scoped roles (d34e19608)
- Change each directory of a namespace spanning several directories to have its own purpose, enabled roles and language default roles, and its own project map row (d34e19608)
- Change! a config enabling roles at the root of a namespace spanning several directories to fail (d34e19608)
  - Migrate: enable those roles in each directory's `.namespace.json` instead
- Add `directorySource` to `future/nexus/cli`, loading a command per subdirectory of the given directories: one holding the entry file mounts the program it default-exports in the current run, one holding only the executable file runs it as its own process with the rest of argv (1336c5634)
- Add `commandMount` to `future/nexus/cli`, a subcommand whose name and aliases are known up front and whose declaration loads only on a match, named by its origin in configuration errors (1336c5634)
- Add `launch` to `future/nexus/cli`, the only call of a program's executable module (1336c5634)
- Add `kind: "program"` to `ProgramDeclaration` (1336c5634)
- Change each directory of a namespace spanning several directories to get its own `directory` structure node, holding its root files and described by its own `.namespace.json` (9742be245)
- Change config `structure` keys below the namespace root to apply in every directory of the namespace (9742be245)
- Add a failure on `children` set on the config `structure` root of a namespace spanning several directories (9742be245)
- Remove the `metafile-kind-conflict` diagnostic code, since metafiles of different directories no longer merge (9742be245)
- Change each directory of a namespace spanning several directories to mirror under its own `tests/<directory>` root key instead of the namespace's name, a nested directory such as `src/web/legacy` at `tests/src/web/legacy` (569cc6226)
- Add the `shared-tests-root-key` failure on a directory named like another namespace (569cc6226)
- Add a refusal of a Claude agent dispatch or `metalbrain agents dispatch` run whose brief names no thoroughness level (0dcc203f3)
- Change `structure.effects.fallback` to split into `{ project, packages }`: `project` ranks unresolved imports and globals the project declares or nothing declares, `packages` ranks external modules nothing ranks; a single level no longer validates (43fb4c2c7)
- Change a module entry's own level in `structure.effects.modules` to rank under `level` instead of `default`, so `symbols.default` alone ranks the default export (52fc1f882)
- Change each custom level in `structure.effects.levels` to be given as `{ name, purpose }`, and project maps to describe it by that purpose (52fc1f882)
- Change project maps to list the configured effect levels instead of the default ones (52fc1f882)
- Change an exact module specifier to rank before any glob, whatever their order (52fc1f882)
- Change an export to rank by the first entry listing it in `symbols`, configured or shipped, before its module's level (52fc1f882)
- Add a report of an effect doc tag above its role's invocation ceiling on variables, default exports, enums and namespaces, as `auaust/import-effects` already charges their invokers (15a1c4921)
- Remove! the `engrenage-hook` binary, sync rewriting hook entries still naming it to `metalbrain hook` (f4779031a)
  - Migrate: delete each `.claude/settings.json` hook entry whose command runs `engrenage-hook claude` or `engrenage agents claude hook`
- Remove `hookProgram` and `hookProgramSource` from `@auaust/engrenage/constants` (f4779031a)
- Change a `HookDefinition` without `program` to default to `metalbrain` (f4779031a)
- Add execution (`globals`, `apis`, `syntax`, `module`) and bundler pass (`bundled`) to environment presets, tuned per registration under `environments.<name>` (33ae283dc)
- Change tsconfig `lib`, `types` and `module`, build targets, `engines.node` and `init`'s generated config to read from the tuning of the registrations they concern (33ae283dc)
- Add a build config failure when the registrations on package entries resolve different runtimes (33ae283dc)
- Remove the `src.host`, `src.baseline`, `src.node`, `src.apis`, `src.bundled` and `bin.node` options (33ae283dc)
- Change environment import rights to derive from each kind's `imports` relations and `inward` policy, replacing `consumesSource` (5bd76d672)
- Change data imports to be checked through `import-environments`, removing `import-data` (5bd76d672)
- Change published packages to let `src` import `data` too (5bd76d672)
- Change environment kinds to be contributed to the `environmentKinds` slot, an `environments` entry naming its `kind` (4efd1af53)
- Change the `environments` config key to resolve to `{ entry, kind }` pairs (4efd1af53)
- Change each environment's languages to be selected with `languages`, in its options or `.environment.json`, replacing `typescript.files` (6ab2fc087)
- Add TSX as the `tsx` language, selected by default in `src` and `tests` only (6ab2fc087)
- Add the placement of a registered environment on any directory below a scope's root with an `.environment.json` holding `environment: <name>`, reporting an unregistered name and a directory the config also places (647da0422)
- Remove! `languages` from `.environment.json` (647da0422)
  - Migrate: move the `languages` of each `.environment.json` to `environments.<name>.languages`, `<name>` being the environment it names
- Change an environment's root namespace to be declared in its `.environment.json`, with a `kind`, in place of its `.namespace.json` (af2da6ad8)
- Add a report of an `.environment.json` outside a scope's direct child directory, beside a `.namespace.json` or naming an unknown kind (af2da6ad8)
- Add the registration of a workspace's environments from the `.environment.json` in its direct child directories (af2da6ad8)
- Change contributed environments to use `discoverDeclaredEnvironment` in place of `resolveEnvironmentDirs` and `hasUnignoredFile` (af2da6ad8)
- Add the `evaluated` role preset for `*.config.ts` modules whose evaluation is their behavior, at the `effectful` level, in `src` and `tooling` (72bddc8ea)
- Change the tooling environment's root files to be classified, so root `*.config.ts` files take the `evaluated` role and lint checks them (72bddc8ea)
- Add the `exports` field to `.domain.json` and config domains, mapping subpaths under a public domain's specifier to its files, and report `private-domain-exports` on a non-public domain declaring it (72bddc8ea)
- Add a refusal, in `planning issue check` and `publish`, of each section of a draft for another repository beyond its symptoms, leads and needed outcome (c3ca37b52)
- Add an external write header part marking an issue published from another repository, dropped when its own repository republishes it (c3ca37b52)
- Add a refusal of a new Plan drafted for another repository (c3ca37b52)
- Change agents to read another repository's records, reports, handoffs and issues, external writes included, as symptoms of a consumer's goal, and write issues for another repository as symptoms and needed outcome (c3ca37b52)
- Add the `fetch` API group: `fetch`, `Request`, `Response`, `Headers`, `FormData` and their init types, without browser globals (11d030a6d)
- Change the API groups to generate from TypeScript's worker lib, dropping the browser-only `performance.timing`, `performance.navigation`, `EventCounts` and the `MediaSource` overload of `URL.createObjectURL` (11d030a6d)
- Change `engrenage gate --all` to run the whole test suite, failing the gate when a test fails (ec8179829)
- Add `engrenage gate --all --skip <step>` to leave out whole-project checks or configured commands by name (ec8179829)
- Change the workflows to drop their test job and the `ci:test` script requirement unless `github.testShards` is above 1; with shards, the check job runs `ci:check` with `--skip=vitest` (ec8179829)
- Change `engrenage init` to write `ci:test` only when `github.testShards` is above 1, and leave it out of the `ci` script (ec8179829)
- Change `auaust/import-effects` to charge references to globals and their static member paths, reached directly or through `globalThis` or a host alias, from ranks each environment's execution host ships (2c6d0c7dc)
- Change `structure.effects.modules` symbols to rank by member path, the longest listed path winning (2c6d0c7dc)
- Change configured `node:` keys to get their bare specifier twin, as shipped ones have (2c6d0c7dc)
- Change `node:perf_hooks` to rank per member, and `process.stdout` and `process.stderr` members to rank apart (2c6d0c7dc)
- Change `import.meta.env` and `process.env.NODE_ENV` to rank `pure` in environments Vite bundles (2c6d0c7dc)
- Add `scenario` to `command()` in `future/nexus/cli`, printing a run of the command or one below it for that scenario unless `--output` names another (eba43a297)
- Change a program's failure handler to receive the run's arguments and reporter (eba43a297)
- Change `future/metalbrain/runtimes` to replace `writeHookContext`, `denyToolUse` and `blockStop` with `toHookOutput`, returning the hook output for the run's printer (eba43a297)
- Change `metalbrain` to load its commands other than its hooks only when a run names no hook (eba43a297)
- Change a metalbrain hook whose program fails to load to fail with exit code 1 instead of failing open with a message (eba43a297)
- Add a refusal of **Tests** on a parent whose own work is only **Housekeeping**, in the issue contract and the issue-drafts rule (46072c6da)
- Change `auaust/import-effects` to rank modules by what evaluating them does apart from what their exports do once invoked (cbe514d5e)
- Change invoking an imported binding to be charged to the position it runs in, including through local functions called at evaluation, and reading one or passing it along to be charged nothing (cbe514d5e)
- Change each import, re-export and `import()` to be charged its module's evaluation, a barrel's own role ceiling included (cbe514d5e)
- Add an `evaluation` level and optional `symbols` to `structure.effects.modules` entries (cbe514d5e)
- Change the `index` and `entry` role presets' evaluation ceiling to `confined` (cbe514d5e)
- Change the `actions`, `adapters`, `operations`, `testutils` and `extension` role presets to a `confined` evaluation ceiling and an `effectful` invocation ceiling (cbe514d5e)
- Add the `agents.instructions` slot, through which extensions register their sections and rules with their category, default selection, paths, former names and conditions (9d3135dd2)
- Change extension section and rule files to allow only `title` and `description` as frontmatter (9d3135dd2)
- Change every issue type to accept **Facts** and **Decisions** sections, and `planning issue create` skeletons to write both (2e163605d)
- Add a refusal of drafts whose **Facts** or **Decisions** are not a flat bulleted list (2e163605d)
- Remove the `tsx` language: `.tsx` files belong to an environment only when it selects `typescript({ tsx: "solid" })` or `typescript({ tsx: "preact" })`, which also sets the tsconfig `jsx` and `jsxImportSource` (6784481c7)
- Add the `typescript()` language selection and its `TypescriptOptions` type to `@auaust/engrenage/typescript` (6784481c7)
- Change the `src` and `tests` environments to drop `.tsx` by default (6784481c7)
- Change the `shopify-app` preset's extensions environment to select Preact TSX through its language instead of tsconfig keys (6784481c7)
- Change `tests.extension` to default to the extensions of the tests environment's languages instead of `.{ts,tsx}` (6784481c7)
- Change! a linked checkout to run from its build instead of its sources, failing before running it when the build is older than the checkout's sources (e7557f4f4)
  - Migrate: run `pnpm build` in a linked checkout after changing its sources
- Add a record of the sources each tsdown build consumed in `.engrenage/build-sources.json`, ignored by Git and never published (e7557f4f4)
- Change `engrenage link` to report a linked checkout as stale from that record instead of file times (e7557f4f4)
- Change the Prettier config resolution and the Vite config loading to stop running natively under the `source` condition (e7557f4f4)
- Change `engrenage agents stats`, `dispatch`, `check`, `rules add` and `skills add` to `metalbrain agents` (75dc54fe3)
- Remove `engrenage agents`, including the legacy `engrenage agents claude hook` no-op (75dc54fe3)
- Change `engrenage debt` to `metalbrain debt` (605cbb375)
- Add `future/metalbrain/facts`, the manifest of word caps, output limit and fragment sources instructions render from (d2cf5e87e)
- Change the word-cap types and constants from `future/metalbrain/records` to `future/metalbrain/facts` (d2cf5e87e)
- Add the `@word-caps` instruction filler, rendering the configured word caps (d2cf5e87e)
- Change `@agent-limits` to a built-in instruction filler (d2cf5e87e)
- Change the PreToolUse guards to run as `metalbrain hook claude PreToolUse guardToolUse`, still blocking on Bash, Agent, Task and SendMessage (cd7ad83d2)
- Change the output limit to run as `metalbrain hook claude PostToolUse limitOutput` (cd7ad83d2)
- Remove `engrenage-hook claude PreToolUse` (cd7ad83d2)
- Change the lint on edit to run as `metalbrain hook claude PostToolUse lintEdit`, noticing a lint failure instead of dropping it (1a75ca14c)
- Change the gated agents' stop gate to run as `metalbrain hook claude Stop gateStop`, blocking with a `block` decision instead of exit code 2 (1a75ca14c)
- Remove `engrenage-hook claude PostToolUse` and `engrenage-hook claude Stop` (1a75ca14c)
- Add `blockStop` to `@auaust/engrenage/future/metalbrain/runtimes` (1a75ca14c)
- Change the SubagentStart, Stop and SubagentStop run records to `metalbrain hook claude <event>`, dropping them from `engrenage-hook claude`, whose `Stop` now requires its `skill` source (beda2c1a7)
- Change agent runs and the tool-call log to record under the main worktree's `.ai/stats` from any linked worktree (beda2c1a7)
- Change the shared instructions to name `pnpm metalbrain` commands, and to record friction and discarded solutions through `metalbrain friction|discarded`, their recurrence from `stats` (3c3c9916d)
- Remove! `.ai/backlog/index.md`: sync deletes it, the Backlog section holds its filing rules and init creates `.ai/backlog/index.yml` instead (3c3c9916d)
  - Migrate: delete `.ai/backlog/index.md`
- Change the issue and backlog word caps in the issue-drafts and word-caps rules to render from the config (3c3c9916d)
- Remove `formatBacklogIndex` and `migrateBacklogIndex` from `future/metalbrain/instructions` (3c3c9916d)
- Change `backlogIndex` in `future/metalbrain/backlog/constants` to `legacyBacklogIndex` (3c3c9916d)
- Add `metalbrain friction|discarded|pending add|list|search|show|close|stats`, storing each log as `.ai/<kind>.yml` (ec2c85faa)
- Change! `.ai/friction.md` and `.ai/discarded.md` to YAML, migrated on sync once no instruction file names them (ec2c85faa)
  - Migrate: add each `- <subject>: <…> — <…>` line of `.ai/friction.md` and `.ai/discarded.md` through `pnpm metalbrain friction|discarded add`, then delete both files and their mentions in instruction files
- Add the `agents.wordCaps.logEntry` word cap (ec2c85faa)
- Change each record field in `future/metalbrain/records` to be declared as `{ type, description }` (ec2c85faa)
- Add one-file record kinds through `location.file`, and counting by `groupBy` through `countRecords` (ec2c85faa)
- Change `metalbrain` to run on nexus's own engine, resolving and validating each run before its action loads (e84fae3dd)
- Change every chained `metalbrain` invocation to name the full command path, as in `friction add … --next friction add …` (e84fae3dd)
- Change `metalbrain` usage errors to print through the run's printer, without Commander's `error: ` prefix (e84fae3dd)
- Change a `metalbrain hook` run to fail open whatever run options precede `hook`, without echoing its usage errors to stderr (e84fae3dd)
- Change a program's failure handler to receive the command path the run resolved to and the default report (e84fae3dd)
- Change the help of repeatable `metalbrain` options to mark them as such (e84fae3dd)
- Change `engrenage planning issue create`, `claim`, `check`, `publish`, `release` and `planning walk check` to `metalbrain planning` (a9c5e75df)
- Change `engrenage github fetch` and `github labels sync` and `prune` to `metalbrain github` (a9c5e75df)
- Remove `engrenage planning` and `engrenage github` (a9c5e75df)
- Remove! `createProgram` from `future/nexus/cli` (d86f15d23)
  - Migrate: declare programs with `program` instead
- Remove `commandRegistration`, `commandExtension` and `commandForwarding` from `future/nexus/cli/constants` (d86f15d23)
- Change `runProgram` to take only a program declaration, dropping its `scenarios` and `detectors` settings in favour of the program's own (d86f15d23)
- Change the package to stop bundling Commander (d86f15d23)
- Remove! `collectArgument` from `nexus/cli` (d86f15d23)
  - Migrate: declare the option `multiple` instead
- Remove! `defineCommand`, `defineLazyCommand`, `defineGroup` and `defineChainedCommand` from `future/nexus/cli` (45e881ee1)
  - Migrate: declare commands with `command`, `argument` and `option` instead
- Remove the `CommandDefinition`, `CommandParameters`, `DefaultActionParameters` and `ExtendCommand` types from `future/nexus/cli` (45e881ee1)
- Change `createProgram` to take only a command declaration (45e881ee1)
- Change nexus's `launch` to take a loader resolving to the program and its run settings, enabling Node's module compile cache before loading it unless `compileCache: false` (6966cbb42)
- Add the `ProgramLaunch` type to the exports of `future/nexus/cli` (6966cbb42)
- Remove `positionalOptions` from `command()`: an option now always binds to the command it follows (ae1a6d2f2)
- Add the `--output <scenario>` run option and detect the scenario otherwise: `agent` for agents, CI and output without a TTY, else `human` (38ed141d7)
- Add the rich and JSON printers, data entries, scenarios, detectors and per-command printer bindings to `future/nexus/cli` (38ed141d7)
- Change `runProgram` to take `scenarios` and `detectors` instead of its `printer` option (38ed141d7)
- Change `metalbrain debt` to take `--output json` instead of its `--json` flag (38ed141d7)
- Change the plan's **Goal** section to **Compass** in drafts and issue checks (6e2dbcc33)
- Change the `agents.wordCaps.goal` option to `agents.wordCaps.compass` (6e2dbcc33)
- Add the `printing` effect level between `pure` and `confined`, which configs listing levels must name (5636f053f)
- Change `node:console` to rank at `printing` (5636f053f)
- Change each default level's purpose to include the levels below it (5636f053f)
- Add chained invocations of any chainable commands to every program on nexus's engine, each running in its own run context, the first failure, thrown or by exit code, stopping the rest while earlier ones keep their effects (f25c2d61b)
- Add `chainable: false` to `command` in `future/nexus/cli`, making a command and every command below it unchainable, as metalbrain's hooks and forwarding commands are (f25c2d61b)
- Remove `runInvocations`, `InvocationsError` and `InvocationFailure` from `future/nexus/cli` (f25c2d61b)
- Add `structure.effects.globals` to rank globals and their member paths ahead of the bundler's and the shipped tables (8c3f24d59)
- Change a global nothing ranks that the project declares or nothing declares to be charged `structure.effects.fallback.project` (8c3f24d59)
- Change `metalbrain <kind> search` to rank results with a query in GitHub code search syntax, its arguments joined into one query (c3e162448)
- Add `metalbrain search`, ranking the entries of every searchable record kind together (c3e162448)
- Add `--limit`, `--offset` and `--text <raw>` to every record search (c3e162448)
- Add `search` to `RecordKind`, declaring each record kind's searchable fields and their weights (c3e162448)
- Change `searchRecords` to take several kinds and a query, returning ranked entries (c3e162448)
- Add the `data.options`, `static.options` and `workspaces.options` config keys, resolving each section's options without discovering the project (fb14a3802)
- Change every contributed environment's options to read from its `<name>.options` key, whatever its kind (fb14a3802)
- Change! record entry IDs to name their kind, such as `BL-3fa9c1` and `FR-08d2e7` (e14c66889)
  - Migrate: replace each `YYMMDD-xxxx` entry ID in the agent records with its kind's namespace, a dash and 6 random lowercase hex characters, and rewrite each citation of it in records, instructions and code
- Change sync to rename former `YYMMDD-xxxx` entry IDs, mapping each to its new ID in `.ai/renamed-ids.yml` (e14c66889)
- Change metalbrain commands to resolve former entry IDs passed to them, naming their new ID (e14c66889)
- Add `metalbrain show` and `metalbrain close`, taking entry IDs of any kind (e14c66889)
- Change the `records` sync check to check every record kind, replacing the `backlog` check (e14c66889)
- Add! a `created` UTC time on every record entry, backfilled on sync from former IDs (2916ce35c)
  - Migrate: give each record entry lacking `created` the day its former `YYMMDD-xxxx` ID names, at midnight UTC as `YYYY-MM-DDT00:00:00Z`, before replacing that ID
- Add `tap <id…> [--note <text>]` to the backlog, friction, discarded and missing commands (2916ce35c)
- Add tap counts to `list` and `search` lines and to `stats`, and taps to `show` (2916ce35c)
- Change search ties to order by newest `created` (2916ce35c)
- Add the union merge of every record file through the synced `.gitattributes` (2916ce35c)
- Change the record check to reject entries without `created` and taps naming no entry (2916ce35c)
- Change the tsconfig options of environments from `<name>.tsconfig` to `environments.<name>.tsconfig` (960d4c47c)
- Change sync to write one root tsconfig per registered environment whose preset has a tsconfig, built-in names or not (960d4c47c)
- Add a failure when `environments.<name>.tsconfig` is set on an environment whose preset has no tsconfig (960d4c47c)
- Change the `environment` config key to `dependencies` (1e86dd9b0)
- Add report entries (line, title, list, table, tree, stack and completion) with semantic span styles, a `Printer` port and the dense printer, exported from `future/nexus/cli` (e30b3edbb)
- Change every `Reporter` method to accept entries (e30b3edbb)
- Add `complete` to `Reporter` for the completion line, shown under `--quiet` (e30b3edbb)
- Change `runProgram` to take `printer` instead of its `reporter` option (e30b3edbb)
- Change the gate's passing line to print under `--quiet` (e30b3edbb)
- Change `planning issue publish` to require `resplit` only when a draft removes a published child from a published issue's `subIssues` or moves a published issue to another parent, refusing it on a draft that only adds or reorders children (cfccae09a)
- Add a refusal of publishing a change to a published issue's `subIssues` or parent under a plan without a `resplit:` reason in its draft manifest (84adf1270)
- Add a dated line per re-split in the plan's generated **Re-split log** section, after **Decisions** (84adf1270)
- Change role contracts and effect ceilings to be checked in every enforced environment, `bin` included (85f704f0f)
- Change default roles to apply to every environment of a kind: a `roles` contribution's `environments` lists environment kinds, no longer environment names (700684c51)
- Change a role's `effects` to accept `{ evaluation, invocation }` ceilings, a single level still setting both (217bf8d4d)
- Change the `index` and `entrypoint` presets to a `pure` evaluation ceiling (217bf8d4d)
- Change structure labels and project maps to show each ceiling where a role's ceilings differ (217bf8d4d)
- Change a role contract's `effects` and an entity's `effects` to resolve to `{ evaluation, invocation }` instead of one level (217bf8d4d)
- Change the role contract's `scoped` flag to `optIn` (206a9fac4)
- Change the `commands`, `components`, `contexts` and `hooks` role presets to a `confined` evaluation ceiling and an `effectful` invocation ceiling (ab77dd0b6)
- Change the `executable` and `testsetup` role presets to `effectful` (ab77dd0b6)
- Change the `schemas` role preset to `confined` (ab77dd0b6)
- Change the `extension` role preset's evaluation ceiling to `pure` (ab77dd0b6)
- Change an app's non-public roles to stay private to their domain: `surface` no longer makes a role public (2e4fed6cd)
- Add a rejection of a `surface` on a role that is not public (2e4fed6cd)
- Remove the role names and role contract constants from the `@auaust/engrenage/roles/constants` subpath (ac3e328a0)
- Change the root tsdown build to stop building workspace code, leaving it to each workspace's own build (e2cbba7c0)
- Remove the workspace entries argument of createTsdownEntries (e2cbba7c0)
- Change every run of a program on nexus's engine to split on bare `--next` tokens, before `--`, each invocation naming its full command path (f9fd5a846)
- Change every invocation to resolve before any action loads, naming the invocation of each usage error (f9fd5a846)
- Change `--next` to be reserved, refusing a command declaring it, so a forwarding command such as `engrenage vitest` receives a bare `--next` only after `--` (f9fd5a846)
- Change run options from any invocation to apply to the whole run, failing on conflicting verbosity flags or differing `--output` values (f9fd5a846)
- Change a program's help to list `--next` and its syntax among the run options (f9fd5a846)
- Change each workspace's files to lint with its own config: its traits, dependencies, TypeScript options, environments and structure select and configure its conventions, recommended rules, import presets and role rules (526b4c92a)
- Change linting to cover workspaces declared only by `.workspace.json` (526b4c92a)
- Remove the `files.workspaces` ESLint scope reference: a convention's `files.code` covers each scope's own code (526b4c92a)
- Add a load failure when a scope places an environment on a directory inside a nested workspace, naming the workspace's `.workspace.json` to register it in (a1f1f18dc)
- Change each scope's `dirs` and `files` globs to stop matching inside nested workspaces (a1f1f18dc)
- Add the `name` config key, which a `.workspace.json` sets to override its glob entry's package name (0b51dc778)
- Change sync to set each workspace's `private` and `publishConfig` from its own `published` trait, and its `devEngines.runtime` from its own `runtime` (0b51dc778)
- Change each workspace's barrels to generate from its own structure (0b51dc778)
- Change! sync to stop writing the `#self/*` import into workspaces (0b51dc778)
  - Migrate: import workspace modules through their synced `#…` aliases and delete the stale `#self/*` entry
- Add the registration of environments in a workspace's `environments`, its glob entry's or `.workspace.json`, placed relative to the workspace, beside the root's registrations each workspace inherits and re-places relative to itself (d83d2525b)
- Change a workspace's top-level namespaces to be placed at the directories its registrations declare (d83d2525b)
- Change each workspace instance's execution, its tsconfig's included, to resolve through the workspace's config, at the workspace's `runtime.node` when its Node major is unset (d83d2525b)
- Add a discovery failure when a workspace's `.workspace.json` or glob entry sets a project-only or invalid key (d83d2525b)
- Change a scope's synced `exports` to leave out a namespace's root `index` and `entry` files (d83d2525b)
- Change segments to require **Done when** (36d925742)
- Add the Shopify theme namespaces, with the `liquid-theme` namespace kind and environment preset and the `liquid` language, declared in each scope selecting the `shopify-theme` preset (7c5e55a40)
- Change! the Shopify theme Vite output to be located only in scopes selecting the `shopify-theme` preset, no longer wherever `@shopify/prettier-plugin-liquid` is installed (7c5e55a40)
- Add the `json` language (7c5e55a40)
- Change workspace code globs to keep out files of non-module languages (7c5e55a40)
- Change `auaust/import-effects` to charge the configured `structure.effects.fallback.project` to an import whose specifier resolves to no module (e30c52e5d)
- Add a report of a side-effect import above its importer's evaluation ceiling with the fixes it takes, and an offer to drop one whose target evaluates `pure` (e30c52e5d)
- Add `imports` to build tool entries, ranking the imports a bundler erases in the environments it bundles (e30c52e5d)
- Change CSS, `?url` and `?raw` imports to rank `pure` in environments Vite bundles (e30c52e5d)
- Change extension skills to register through the `agents.instructions` slot, with their category, default selection, invocation, former names and conditions (87d8c0349)
- Change extension skill files to allow only `title` and `description` as frontmatter (87d8c0349)
- Add a refusal of **Steps** sections and `Checkpoint:` lines in issue bodies, naming their conversion to **Done when** and **Context** (9c0112a08)
- Change task leaves, parents, plans and problems going to a worker, and problem drafts, to require **Done when** (9c0112a08)
- Add **Provides** to tasks and **Fix** to problems: a problem with **Fix** goes to a worker, one with **Leads** or neither to a debugger (9c0112a08)
- Change a problem still holding **Steps** to go to a debugger (9c0112a08)
- Change segments to forbid **Provides** and **Tests**, and parents to forbid **Leads** and **Fix** (9c0112a08)
- Change a parent without **Housekeeping** to go to a worker once its sub-issues are closed, and `planning walk check` to mark ready plans and segments as `verification` (9c0112a08)
- Change debugger drafts to be checked against the required sections too (9c0112a08)
- Change `auaust/import-effects` to charge writes by who owns the state they change: nothing for the running function's own, `confined` for received, enclosing-function and unexported module state, `effectful` for exported module state, imported bindings and globals (511466fa1)
- Change `auaust/import-effects` to charge `observing` for reading a `let` or `var` another function declares (511466fa1)
- Change `auaust/import-effects` to charge reading a ranked member path of an external binding, such as `env.HOME` from `node:process`, its member rank (511466fa1)
- Change the subagent's thoroughness level to read from a brief's `Thoroughness:` line instead of `Budget:` (c04499bb9)
- Change the `metalbrain hook claude budget` command to `metalbrain hook claude thoroughness` (c04499bb9)
- Change the agent frontmatter key `budget` to `thoroughness` (c04499bb9)
- Change a `Thoroughness stop:` report to record as the `thoroughness` outcome instead of `Budget stop:` as `budget` (c04499bb9)
- Change! a run record's `budget` entry to `thoroughness` and its `budget` field to `limit`, reading older records as before (c04499bb9)
  - Migrate: delete the `.ai/stats` run records holding a `budget` entry or outcome, and the `.running` markers holding a bare role instead of JSON
- Change the `metalbrain/budgets.json` subpath to `metalbrain/thoroughness.json` and the subagent state files `.budget.json` to `.thoroughness.json` (c04499bb9)
- Change the `metalbrain/runtimes` exports `budgetExtension`, `budgetLevels`, `checkBudget`, `isBudgetLevel`, `parseBudgetState`, `readBudgets` and `AgentRunBudget` to `thoroughnessExtension`, `thoroughnessLevels`, `checkThoroughness`, `isThoroughnessLevel`, `parseThoroughnessState`, `readThoroughnessLimits` and `AgentRunThoroughness` (c04499bb9)
- Change agent stats to show the level and token limit under the `Thoroughness` and `Token limit` columns (c04499bb9)
- Change the hook's warnings to read as thoroughness warnings past a token limit (c04499bb9)
- Change the dispatch level's name to thoroughness: `Thoroughness:` brief lines, `Thoroughness stop:` reports, Analysis › Thoroughness levels (6ead28186)
- Change word budgets to word caps in the instructions (6ead28186)
- Change request analysis to take the smallest step toward the ideal, recording what it leaves instead of dropping it (6ead28186)
- Change every skill to reserve instruction changes to the writer, exempting config or code changes that alter synced instructions (6ead28186)
- Change the instructions to keep the grammar carrying conditions, exceptions, sequence and scope, rewriting the over-compressed rules (6ead28186)
- Change mergers to default to the `scoped` level (6ead28186)
- Change the wording of implement's level stop, curation's parallel analysers, debugging's no-commit rule and architecture review's analysis method to clarify them (6ead28186)
- Change the `toolsAgents` built-in extension to `toolsMetalbrain`, now named `tools/metalbrain`, `toolsAgentsClaude` only registering the Claude runtime (e39532429)
- Add the `toolsMetalbrainClaude` built-in extension (e39532429)
- Remove the `@auaust/engrenage/agents`, `agents/constants`, `agents/claude` and `agents/claude/constants` entries (e39532429)
- Add `@auaust/engrenage/metalbrain`, `metalbrain/constants`, `metalbrain/claude` and `metalbrain/claude/constants` for engrenage's metalbrain glue (e39532429)
- Add `@auaust/engrenage/future/metalbrain/{backlog,instructions,records,runtimes}` and their `/constants` subpaths for the code bound for `@auaust/metalbrain` (e39532429)
- Change `engrenage typecheck` and the gate's typecheck step to fail when no environment is type-checked (de2994070)
- Change `engrenage typecheck` and the gate to name the environments they skip, with `check: false` or a disabled tsconfig (de2994070)
- Change `engrenage typecheck` and the gate to name the environments holding TypeScript files without a tsconfig, which they skip (de2994070)
- Change `engrenage typecheck -p` to check the project it names instead of building the base tsconfig (de2994070)
- Change every environment's TypeScript files to drop `.mts` and `.cts` by default: globs, tsconfig includes, test patterns, aliases, workspace exports and barrels take `.ts` alone (6e3c3daf3)
- Add the `moduleExtensions` TypeScript option, as in `typescript({ moduleExtensions: [".mts", ".cts"] })`, to opt an environment into those module formats (6e3c3daf3)
- Change an unpublished scope's `src` to export only its designed entries to the workspaces importing it, `.tsx` entries included (4a99bc7bc)
- Add `--silent` and `--quiet` to every command (3cc649e12)
- Change `--debug` and the program's debug variable to print every debug report besides stack traces (3cc649e12)
- Add a usage error rejecting two verbosity flags given together (3cc649e12)
- Change reporters passed to `runProgram` to require a `debug` method (3cc649e12)
- Change Vitest to collect only the tests environment's test files, with or without the `published` trait (6b1679f1e)
- Change each workspace's tests to be collected by its own `tests` options, and none of a workspace without an active tests environment (6b1679f1e)
- Change! the `agents.budgets` config section to `agents.wordCaps` (5fd1d6e62)
  - Migrate: rename `agents.budgets` to `agents.wordCaps` in the engrenage config
- Change the `word-budgets` sync check to `word-caps` (5fd1d6e62)
- Change! `.engrenage/word-budgets.json` to `.engrenage/word-caps.json`, moved on sync (5fd1d6e62)
  - Migrate: rename `.engrenage/word-budgets.json` to `.engrenage/word-caps.json`
- Change the `metalbrain/records` exports `BudgetFinding`, `BudgetKind`, `BudgetMode`, `Budgets` and `formatBudgetFinding` to `WordCapFinding`, `WordCapKind`, `WordCapMode`, `WordCaps` and `formatWordCapFinding` (5fd1d6e62)
- Change a record kind's `budget` key to `wordCap` (5fd1d6e62)
- Change texts over their word cap to be reported as such instead of over their budget (5fd1d6e62)
- Change! the `budgets` agent rule to `word-caps`, moving `.claude/rules/budgets.md` on sync (5fd1d6e62)
  - Migrate: rename `.claude/rules/budgets.md` to `word-caps.md` and rewrite each `@reference` marker naming `rules/budgets.md` to `rules/word-caps.md`
- Change each workspace to resolve through its own config, reached with `context.scope(dir)`: project keys resolve through the root, inherited keys over the root's values, the rest from the workspace's glob entry, preset and `.workspace.json` (4f3b920ed)
- Add the `scope` extensions declare for each config key: `project`, `scoped` or `inherited` (4f3b920ed)
- Change a `workspaces` glob entry to accept config keys, refusing project-only ones there and in `.workspace.json` (4f3b920ed)
- Change `define` to resolve per workspace: a workspace's builds get only the values it sets, none of the root's (80ea129ce)
- Change a workspace's defined globals to be declared in its own `src` declarations file (80ea129ce)
- Change! workspace environments to stop inheriting the root environment of the same key (d09f73e65)
  - Migrate: share root settings through an environment preset the root declares and the workspace environment selects
- Change an empty `execution.apis` list to be accepted whatever the environment's globals (d09f73e65)
- Change sync to write one tsconfig per TypeScript environment placed in a workspace, at its tsconfig `path` resolved against the workspace, referenced by the base tsconfig (7e7d9205c)
- Remove! `workspaces.<glob>.tsconfig` (7e7d9205c)
  - Migrate: set its options on `environments.<name>.tsconfig` instead
- Change! sync to stop writing each workspace's `tsconfig.json`, leaving it on disk, except in a `shopify-app` extension, where the `shopify-extensions` environment writes it (7e7d9205c)
  - Migrate: delete each workspace's `tsconfig.json` outside `shopify-app` extensions, moving its options to `environments.<name>.tsconfig`
- Add a failure when two tsconfigs resolve to one file (7e7d9205c)
- Change workspaces to be discovered by their `.workspace.json`, reporting a `workspaces` glob match without one (77f87c568)
- Change `Entity.workspace` to `Entity.scope`, and `Entity.environment` to be optional, unset for a file outside every environment of its scope (670bdee0a)
- Change the lint message refusing an import of an undeclared workspace dependency to name the scope (670bdee0a)
- Add the list of scope dependencies under `## Scopes` in the generated project map (670bdee0a)
- Change a workspace's tests tsconfig to exclude its own test fixtures, and ESLint, jscpd and Vitest to treat every workspace's fixtures as fixtures (d4690b4ee)
- Change! a workspace's tsconfigs to include its own source declarations file instead of the root's (d4690b4ee)
  - Migrate: set `execution.globals` on each workspace environment that relied on the root's ambient types
- Change each workspace's tests to run in its own Vitest project, with its own `define` values, test patterns and setup files, in the root's single run (b2f01417b)
- Change workspace tests to keep out the root's test patterns and setup files (b2f01417b)
- Change! the `workspaces` glob entries to move under `workspaces.globs`, preset keys included (2ea9fe37c)
- Add `workspaces.extra`: `"report"` reports each `.workspace.json` no glob matches as an `unmatched-workspace` error and ignores it, `"accept"` (default) keeps it a workspace (2ea9fe37c)

### Patch Changes

- Add thinking share, batched calls and 5-minute cache misses per agent to `metalbrain agents stats` (ae9f9eb66)
- Add tool results by family and the largest tool results to `metalbrain agents stats` (ae9f9eb66)
- Add calls per model to `metalbrain agents stats` (ae9f9eb66)
- Add a refusal of agent commit subjects without a commit type from the git rule, and of agent commit bodies other than `Closes`/`Towards` lines (c59ec6076)
- Add a refusal of agent commit attribution lines when `agents.attribution` is `false` (c59ec6076)
- Add a refusal of agent commits raising counts in `eslint-suppressions.json` (c59ec6076)
- Add a denial of `git push` in Claude settings (c59ec6076)
- Change dispatched agents to write their reports to a file under `.ai/reports/` their dispatcher names, ending with a short reading guide instead of the full report (828e44e5c)
- Change dispatchers to forward reports by path, read only the parts they act on and delete each once its findings are applied or recorded (828e44e5c)
- Add each agent run's budget level, budget and warning count to agent stats (16c66c521)
- Add dollar cost per role, agent and model to `metalbrain agents stats` (916522706)
- Change! agent run tokens to be recorded per model and price tier (916522706)
  - Migrate: delete the `.ai/stats` run records holding a `model` and `tokens` instead of `models`
- Change model facts to match through aliases and dated model ids (916522706)
- Add a record of each subagent run's `Draft:` and `Backlog:` brief lines and its hand-back outcome (0fd960a27)
- Add `--outcome` to `metalbrain agents stats`, aggregating runs by outcome and by role with outcome (0fd960a27)
- Change the default word budgets of issue goals, context and done-when sections to 150 and of backlog entries to 100 (0fd960a27)
- Add `--all` and `--since <date>` to `metalbrain agents stats`, aggregating runs across sessions by role, model and day (9ccfdf4ab)
- Add an `engrenage` condition to a bundled `src`'s generated `#` aliases, targeting their `.ts` module, so `engrenage`, its scripts and `node -C engrenage` load programs and config importing them (cb27278f5)
- Add an architecture review to the planning, consultant and shape skills, run on any work placing code or a capability, creating a feature or touching the structure it reviews: scope, ownership, dependency direction, boundaries, roles and tooling of a plan's structure (9828b0822)
- Change the walker to pass a user's architecture review request to the consultant (9828b0822)
- Change `node:async_hooks` to rank per member, constructing an `AsyncLocalStorage` `pure` and its `bind` and `snapshot` `observing` (ebf90b802)
- Add to the instructions the actions Claude Code's auto mode denies in the scratchpad and what to do instead (92d187b7d)
- Change the backlog instructions to create backlog categories and entries through `pnpm metalbrain backlog`, never renumbering entries (74f16711d)
- Add the generated `.ai/backlog/index.yml`, listing each category's purpose and entry IDs, written on every backlog write and on sync (3498e2432)
- Remove the category list from `.ai/backlog/index.md` (3498e2432)
- Add a Basis design criterion that weighs statements by their author only to decide who may permit or control an action, or as a fact's source (cfd4f0ab4)
- Change the instructions to catch instruction text that weighs a statement by its author for anything else (cfd4f0ab4)
- Change the shipped instructions to key on each statement's basis instead of who made it: consent the user gave counts wherever an instruction requires it, recorded or in chat, dispatchers brief the decisions work rests on, and the lapse log takes only departures from requests the decision protocol had agents follow (f828411e9)
- Change the shipped instructions to require a premise clause only for decisions, and to replace case lists, examples and reason clauses with the principles they stand for (f828411e9)
- Change the instructions to close an issue when its `Closes` commit reaches the default branch on GitHub, by hand only when no commit resolves it or, judged for each issue, leaving it open would block other work (f828411e9)
- Change dispatchers to brief a `Report:` path only when they forward the report or read it by part, and to write a brief's `Issue:` line as `<owner>/<repo>#<n>` (f828411e9)
- Change writers to add a changeset when the instruction sources they edit ship in a published package (f828411e9)
- Change the instructions to check consumers before removing a pre-1.0 contract part, and to remove it without a worker scope stop (c93ad47ec)
- Change the instructions to route doubt on fit to `@provisional` and unsettled export contracts to `@experimental`, not `@debt` (c93ad47ec)
- Change the instructions to bound what debuggers fix after the full gate, filing failures outside their input (c93ad47ec)
- Change the instructions to settle structure in inner planners and report it from workers, and to scope the architecture review by its own opening (c93ad47ec)
- Change the instructions to reopen a repeated suggestion only on a new distinction (c93ad47ec)
- Add `engrenage batiment map --output json`, printing the structure report's facts and diagnostics (693103ea3)
- Change `engrenage structure` to `engrenage batiment map` and its gate step to `batiment map --check` (2756e81b8)
- Change agents to add records without searching first, act on the similar entries `add` lists, pass `--keywords` for duplicates worded otherwise, and chain writes with `--next` (da830de49)
- Change orchestrating main sessions to log each follow-up they leave for later as a pending entry with its owner, and close it once handled (da830de49)
- Change walk mergers to run only at segment, nested-plan, task-tree-top and walk-end boundaries, leaves to commit without a per-leaf review, and mergers to start from the full test suite and fix their findings themselves (da830de49)
- Add the worktree gate to the merger agent's stop (da830de49)
- Change dispatch briefs to keep out checkout and commit instructions (e82573862)
- Change issue drafts to require a reason for each decision, constraint and no-go (e82573862)
- Change backlog instructions to point to the generated `index.yml` for categories (e82573862)
- Change every dispatched agent given a report path to write its report file, read-only agents included and whatever its harness asks (71d9dd99a)
- Change dispatchers to leave out of briefs what the agent can work out cheaply and how it works, keeping facts costly to re-derive and limiting the files an agent may change only where its role leaves that to the brief (71d9dd99a)
- Change a brief's `Budget:` level to read anywhere in its text, not only on a line of its own (d3ff7221b)
- Change a subagent's budget to measure per contact: each message from its caller, a resume included, opens a new window (b372025dd)
- Change a dispatched agent past its budget level to finish a remainder inside its task whose changes are already decided, stopping at the budget hook's second warning (fbac03d87)
- Change a subagent's budget window to open only on a caller message holding a `Budget:` line (be4a8bb42)
- Remove the agent-records rule keeping project defects out of the logs (be4a8bb42)
- Change the build tool's types, such as `vite/client`, to apply to every environment it bundles in each workspace that selects it, instead of the root `src` environment alone (6c3295703)
- Change each chained invocation's completion lines to time on their own, a chain that runs every invocation ending on a completion line with the run's total time (488041ecd)
- Change the package to ship its `CHANGELOG.md`, and the `files` field `engrenage sync` writes to list a project's root `CHANGELOG.md` (83e065160)
- Add the backlog entry word cap to `metalbrain backlog add --help` (83e065160)
- Change the engrenage, metalbrain and batiment commands to share the compile cache with the processes they spawn (83655eb75)
- Fix CLI runs crashing with an unhandled EPIPE when their output pipe closes early (2677dffc1)
- Change `auaust/import-effects` to charge a local function's reads and writes of its enclosing function's variables as that function's own when it only runs inside the enclosing function's invocations (973558bf2)
- Change `vitest`, `vitest:coverage` and `vitest:dist` to read a leading `run`, and `vitest:watch` a leading `watch` or `dev`, as the mode they already run instead of a file filter, rejecting a leading mode they never run (bcbd18b66)
- Change `jscpd` clone reports to print full paths instead of bare file names (bcbd18b66)
- Add a warning when `gate` finds no staged file while unstaged changes exist, naming them and `--worktree` (bcbd18b66)
- Change `planning issue create --parent` and `--after` to take a new draft's slug without its `new-` prefix (bcbd18b66)
- Change loosely written Closes and Towards lines of a commit message to be rewritten into one canonical reference paragraph instead of refused (dd3b66e4f)
- Change agents to loosen the ties of members marked `[debt: …]` wherever their change touches them, and never take such a member as precedent (eaf9eeb8c)
- Change a missing Compass to render an instruction to draft the Compass with the user and set `agents.compass`, instead of an empty `compass` section (eaf9eeb8c)
- Change the `compass` section to explain the Compass and its composition, and the main session to draft a missing one with the user (3780c1fff)
- Change shaping, analysis and planning to open by settling the work's Compass with the user (3780c1fff)
- Change the shared sections, trimmed to restore the agents' word caps (3780c1fff)
- Change every agent to pause on work outside its Compass, judge each part of wider work by its own Compass, and record a scope the user confirms where its owner states it (9eef8808b)
- Change workers, inner planners and mergers to read the nearest plan's **Compass**, and workers to stop on work outside it (9eef8808b)
- Change the instructions to state what a plan's **Compass** involves, and the architecture review to name purposes as such (9eef8808b)
- Change every contributed environment to be placed from the `dirs` and `files` of its `<name>.options` key, discovering the project once per config (bc7b9f9b8)
- Add the `structure.context` config key, batiment's driver answering discovery and walks (bc7b9f9b8)
- Change imports between the directories of one namespace to be checked against the same boundary rules as imports within a directory (244aeb140)
- Change the debugger to run the full gate before reporting, deciding each failure as an input of its own (559e73134)
- Change the merger to start its boundary review from the full gate instead of the test suite (559e73134)
- Change the instructions to run the full gate, and the whole test suite, only where a skill, brief or the user asks for it, and to point the Environment test command at targeted tests (559e73134)
- Add `declare()` to type a `define.values` global a build tool's own config sets, declaring it in `env.d.ts` without passing it to any tool (8febd181d)
- Change `import-specifiers`, the boundary rules and the import cycle check to resolve the `#…` imports a package.json declares by hand (73cf73abd)
- Add a shared definition of better design, a merits test for new structure and the decision costs of code changes, loaded by every code-designing skill (4e85b2208)
- Add a `tests` agent rule, offered at init, directing reuse of fixtures and instances and tests of behavior free of real timings (4e85b2208)
- Change the instructions to allow `@provisional` doc tags among agent comments (4e85b2208)
- Change workers, debuggers, mergers and gatherers to report a defeated premise or a doubted reading, and to weigh new structure by its reach instead of by its kind (4e85b2208)
- Change the attribution rule to name commit messages again (81b4e618f)
- Change worker discoveries and deviations to route to the consultant alike (81b4e618f)
- Add a review of concurrent leaves for diverging shared models (81b4e618f)
- Change worker reports to require evidence per Done when clause (81b4e618f)
- Change blocked reports to open with `Blocked:`, recorded as blocked runs (81b4e618f)
- Change an environment of a namespace spanning several directories to take language settings, such as JSX, only from the environments of the directories its own may import under the root `layers` and `relation` (549a7071f)
- Add `{ "relation": …, "dirs": […] }` to `.namespace.json` `imports`, scoping a grant to some directories of its target, so import lint, JSX settings and source declarations reach only those directories (afd04a600)
- Add the `unknown-import-directory` report of a granted directory its target does not span (afd04a600)
- Add `Budget:` levels to dispatch briefs, with per-role defaults, that cap how far a dispatched agent digs before it reports a budget stop, its remaining work then handed to a fresh agent (3db2a9471)
- Add a denial of a worker or debugger dispatch whose briefed issue cannot be read from GitHub, naming the registered repositories when the briefed one is unknown (c0244bd97)
- Change the dispatcher-only budget and backlog rules to move out of `AGENTS.md` into a shared `dispatching.md` the dispatching skills load (a2d40a19d)
- Add `docs.budgets` and `docs.overrun`, the doc budget of each tier (ab4fcc794)
- Add the role contract's `docs` tier, `spec` for `ports` and `apis` and `helper` for `utils`, `types`, `testutils`, `fixtures`, `declarations` and `adapters` (ab4fcc794)
- Change interface member docs to be required by the role's `spec` tier instead of its `ports` or `apis` name (ab4fcc794)
- Add `auaust/doc-length`, reporting at `info` each doc whose description runs over its tier's cap for its position, up to `docs.overrun` times that cap (54a1a9c66)
- Add `auaust/doc-overrun`, reporting at `warn` each doc whose description runs past `docs.overrun` times its tier's cap (54a1a9c66)
- Add `auaust/doc-required`, reporting at `warn` the undocumented symbols of tiers whose `require` is `warn` (280c4c936)
- Change `auaust/documented` to report only files whose tier's `require` is `info`, a symbol being user-facing by its tier's `reach` (280c4c936)
- Change the `surface` reach to read as `package` under the `published` trait and `domain` without it (280c4c936)
- Add a report of undocumented members of inline options types user-facing functions take, nested ones included (280c4c936)
- Change the documentation reports to skip plain aliases of a list or upstream type, and interface members a documented base member declares (280c4c936)
- Change `auaust/documented` to report undocumented exports of every package entry, constants and role subpaths included, not only `entry.ts` files (fd67faa91)
- Change workspace exports to export each module of a public role at every depth its `nesting` allows (fd8643521)
- Add the domain `publicRoles` option, making roles public in that domain's subtree only, for lint and workspace exports alike (fd8643521)
- Change `auaust/import-effects` to charge only the exports it sees a dynamic import invoke or read, through `await` and the binding, destructured name or member it reaches (b87d5795e)
- Add an `auaust/import-effect-hints` hint of a dynamic import or namespace import that escapes unfollowed as passing its callable exports (b87d5795e)
- Change agents to see the unfixable `warn` lint reports of an edited file beside its `info` ones, each labelled with its severity (3cd7accdb)
- Change `engrenage` to run on nexus's own engine, resolving and validating each run before its action loads (2d9779507)
- Change `runProgram` to accept a program declaration (2d9779507)
- Add the `program`, `ProgramDeclaration` and `RunSettings` exports (2d9779507)
- Change usage errors to print through the run's printer, without Commander's `error: ` prefix, so `--silent` hides them (2d9779507)
- Change `engrenage --help` to print as the contract of every command (2d9779507)
- Change a nested help path to name the group of an unknown command (2d9779507)
- Fix bundled `#` aliases of a namespace spanning several environments listing only the `src` environment's extensions (08c94987a)
- Change a namespace directory's top-level modules to be aliased by every extension their environment's language takes, `.tsx` included (08c94987a)
- Add the option for an `environments` slot entry to name the environment preset its default registration uses (6c3b557ce)
- Add globs to `environments.<name>.dirs`, placing an environment on each directory a glob matches (d97a8d83a)
- Change an environment tsconfig to exclude the directories other environments are placed on below its own, keeping its own placements below those (d97a8d83a)
- Change a root environment tsconfig to include only its placements outside workspaces (d97a8d83a)
- Change an environment's layout to be selected by name, the CLI tree being the commands layout (49532216c)
- Add `environment` to `Entity`, resolving each file's environment from its file placement, else its nearest directory placement (4b4f1f1cd)
- Add the `environment-placement-conflict` structure diagnostic, reporting two environments placed on one directory or file and keeping the first registered (4b4f1f1cd)
- Change each top-level namespace's globs, lint scope and tsconfig `include` to derive from environment placements (4b4f1f1cd)
- Add the `environments` config record, registering environments by name, each naming a preset, tuning its languages and placing it on directories and root files (bb0da815e)
- Add the `environmentPresets` extension slot and the `createEnvironmentPreset` helper and `EnvironmentPreset` type to the extension surface (bb0da815e)
- Remove the `environmentKinds` extension slot and the `kind` field of `environments` slot entries (bb0da815e)
- Add each top-level namespace's purpose and each workspace's purpose to the project map (9d7d64997)
- Add the `missing-purpose` warning on an environment root without a purpose (9d7d64997)
- Change the purpose of a namespace without structure to read from its `.namespace.json` (9d7d64997)
- Add documentation of the exports of `@auaust/engrenage/eslint` and `@auaust/engrenage/eslint/constants`, and of the options of the convention and delegate definers (e8c926e1a)
- Change `@typescript-eslint/no-explicit-any` and `@typescript-eslint/ban-ts-comment` to report at info severity (ee4810343)
- Add the `cli.commands` slot: extensions contribute commands engrenage mounts after its own and before the project's scripts, each loaded only when a run names it (0b9ad56b9)
- Add a failure of a contributed command whose extension is inactive before it runs, naming how to activate it, such as the package to install (0b9ad56b9)
- Add `when.preset` to extensions, activating them in each scope selecting that preset (c996b3f49)
- Change listed extensions to accept `when.config` (c996b3f49)
- Add a rejection of an extension whose `when.preset` names a preset no registered extension contributes (c996b3f49)
- Change! the external write notice of published issues to render as a blockquote on its own line, still reading the unquoted form of issues published before (8551a5ed9)
  - Migrate: in each issue body holding an unquoted `External write from <owner>/<repo>:` notice, move it to the body's first line, prefixed with `> ` and followed by a blank line
- Change `--help` to list every other command when a command loader or a command's loaded options, choices or help fail to load, warning with each error (04ad7e104)
- Change an unknown command's usage error to report its suggestions when a command loader fails, followed by the loader's error (04ad7e104)
- Change a command a later loader provides to fail with the error of an earlier loader that failed, running nothing (04ad7e104)
- Change help to load only the config keys its listings read, speeding it up (761a28ac0)
- Change the TypeScript compiler to load only when a tsconfig is read (761a28ac0)
- Change metalbrain help to load without the agent record engine (761a28ac0)
- Change agents to record a finding before telling anyone of it, and to write every due record and backlog entry before a turn ends (417f90013)
- Change callers to record the bugs, gaps and unmarked debt their agents report (417f90013)
- Add documentation of the exports of `@auaust/engrenage/blocks/internals`, `@auaust/engrenage/filesystem/internals` and `@auaust/engrenage/options/internals`, and of the options of their functions (e3181c772)
- Add a `gate --all` failure under a generator's name when running it changes, adds or removes an output Git does not ignore (d12aba17a)
- Add the `generators` config key, declaring each scope's code generators with their command, input globs and output globs (b2e52dad0)
- Add generator runs before the fixes of the staged and worktree gates, for each generator whose inputs a changed, deleted or renamed-away file matches or one of whose outputs is missing, and for every generator under `gate --all` (b2e52dad0)
- Change a staged gate run to restage the tracked outputs a generator changes (b2e52dad0)
- Add the report of a failing generator under its name (b2e52dad0)
- Change declared generator outputs to be treated as generated files (b2e52dad0)
- Add the `generate` gate stage, run first (b2e52dad0)
- Change every gate step's run to receive the removed files (b2e52dad0)
- Add `name` to a gate step's result, naming its failure and warnings (b2e52dad0)
- Fix the gate reusing a passed run's pass when a generated file Git ignores differs from that run's, leaving that file stale (e6e8de76d)
- Change ESLint to load in the gate only when it lints (eaa31a1a7)
- Fix the gate lock left behind when the gate is stopped right as it takes the lock (5753c80c2)
- Change a passing `engrenage gate` run to print the steps and file count it checked, or that it checked nothing (52437d4b2)
- Change `engrenage gate` to print its duration and that of each stage that ran on one line at the end, and every stage and step with `--timings` (a9288066c)
- Change config loads in repositories with many git-ignored files to run faster (fcf924b57)
- Fix git-ignored paths holding glob characters, such as `[id]`, being excluded as globs instead of as themselves only (fcf924b57)
- Change nested `.gitignore` files to be listed through Git, which skips those in ignored directories and lists none outside a repository (fcf924b57)
- Change GitHub requests to use REST API version `2026-03-10`, so planning and label commands print no deprecation warnings (bf6ee86f3)
- Remove the git, attribution and TypeScript rule text the commit gate and Claude settings now enforce (7d356a9ff)
- Change walkers to judge shared contracts by `walk check`'s `Model:` lines and send open Planning when it lists `Planning due:` (7d356a9ff)
- Change the instruction-writing skill to keep failure clauses and examples out of the rules it drafts (7d356a9ff)
- Add a **Housekeeping** section to Tasks and Problems for a parent's trivial follow-up work, exclusive with **Steps**, **Leads** and **Tests**, and requiring sub-issues (020a7bb49)
- Change a Task to require **Steps** or **Housekeeping**, with **Tests** only alongside **Steps** (020a7bb49)
- Change every agent to be denied an issue with **Housekeeping**, and `planning walk check` to name the orchestrator for it (020a7bb49)
- Change fresh Task and Problem drafts to hold **Housekeeping** with a guiding comment (020a7bb49)
- Change planners to write trivial follow-up work as **Housekeeping**, and walking and shape sessions to apply it themselves, only as written (020a7bb49)
- Change config loading in projects with many git-ignored files to run faster (aad39401a)
- Add the `auaust/import-effect-hints` info rule, hinting at effects `auaust/import-effects` cannot prove: code a function created inside a tagged one runs above that tag, callable bindings passed without being invoked above the invocation ceiling, and writes to values a call result or a reassignment hides (4742e7137)
- Change each environment's tsconfig to get the JSX settings of the environments whose modules it may import (c3b365b78)
- Add a sync failure when the environments an environment may import set different JSX flavours (c3b365b78)
- Change a workspace's builds and tests to define the `define` values of each workspace it imports, its own winning on a shared name (21dc3ecac)
- Change each environment's tsconfig to include the `env.d.ts` of every environment it may import, a workspace dependency's included, at directories its grants reach (f3749219f)
- Change a workspace to get no JSX settings or declarations from a published root it depends on (f3749219f)
- Fix workspaces inheriting root config records whose keys hold dots, such as dotted member paths under a global's `symbols` (a32c8d058)
- Change doc blocks holding a single bare tag to print on one line, as `/** @internal */` (6d31a3ab9)
- Change each code-designing skill and agent body to inline the design criteria instead of pointing to a copy beside it (f96f1e859)
- Change the debugging skill and debugger agent to inline the analysis method (f96f1e859)
- Change sync to skip the tsconfig of an environment instance holding no file of its own in its languages, outside other environments' placements nested in it (8f050283e)
- Change `tsconfig.tests.dist.json` to be written only for an active root `tests` environment instance, and a dist test or typecheck run without one to fail (8f050283e)
- Add `pnpm batiment` to the commands agent instructions run tools through (1e6f6a17f)
- Remove instruction text on commit reference lines and the backlog word cap, which the commit gate and `metalbrain backlog add` now state (1e6f6a17f)
- Change the writer to raise a word budget for growth a request needs once no supporting-file split fits, instead of cutting instructions to fit (86800ace8)
- Add `metalbrain agents hints`, which renders the agent instructions and lists the example markers, parenthetical lists or definitions, rationale clauses and hedge words in their changed prose, or in all of it with `--all` (c6b9d81d3)
- Add the `metalbrain instruction-lapse` log, recording what happened and what should have happened (d0f8b63be)
- Change agents to record each instruction lapse they see, a user's correction included, in the `instruction-lapse` log (5618355ef)
- Change the instructions to count lookups and retries a silent or ambiguous instruction costs as instruction lapses, and work-product defects as none (5618355ef)
- Change friction to cover only what tools or the environment cost, the project's code and docs included (5618355ef)
- Change curation to turn recurring instruction lapses into backlog entries (5618355ef)
- Change instruction-change requests to no longer name the current text's sites (2c599279b)
- Change the instructions to teach agents `pnpm metalbrain debt --output json` and record commands chained with `--next`, each naming its command, a failure undoing none of the earlier ones (fabaa580c)
- Add a check that each **Provides** line names a Model heading of the nearest plan (5192b5351)
- Add a check that each **Tests** case states its expected outcome as `<case> → <outcome>` (5192b5351)
- Add a warning on a trivial leaf small enough to merge into a sibling, without failing checks, publishing or dispatch (5192b5351)
- Change issues to be sized to as many whole outcomes as one worker run can deliver, splitting only what exceeds it into the fewest sub-issues (77538ccda)
- Change the default issue word caps to 110 for Goal, 120 for Context and 110 for Done when (3c3c9916d)
- Fix `@` lines inside JSDoc code fences indented up to three spaces or opened with tildes starting a tag instead of staying in the description (5ca13a30c)
- Fix a config's list adjustment replacing a preset's adjustment of the same list instead of composing with it, so `shopify-app`'s Polaris types stay beside appended `tsconfig.types` (ce3f328e9)
- Add a denial of `gh issue view` of an issue whose copy `.ai/issues/` already holds, unless it asks for comments or fields the copy lacks (72be2233d)
- Add a warning to Claude agents when a shell command's output passes `agents.outputLimit` characters (72be2233d)
- Change `engrenage link` and `--restore` to point a linked package's executables in `node_modules/.bin` at its checkout, and `--remove` to point them back at the installed package (8dfb1cfc9)
- Add a links sync check failure when an install points a linked package's executables away from its checkout (8dfb1cfc9)
- Change `engrenage link --restore`, `--remove` and the link list to run without loading the project config, so a config needing the linked checkout no longer blocks restoring it after an install (62019b237)
- Change the `metalbrain` and `batiment` bins to run the linked checkout, as `engrenage` does (29433593e)
- Change `engrenage` to restore linked checkouts and their new executables whenever it runs, and to run the linked checkout's `engrenage` when an install replaced it (f2d744397)
- Add a synced `prepare` script running `pnpm engrenage link --restore`, after any command it already runs (f2d744397)
- Change `engrenage pnpm upgrade` to restore linked checkouts after its installs (f2d744397)
- Change `engrenage link --restore` to restore every linked checkout that exists, then report the missing ones (f2d744397)
- Add a refusal of commits of agent reports under `.ai/reports/`, added to the default `git.local.files` (c4b6adddb)
- Change every agents sync to install `request-analysis.md` at `.claude/shared/` and point the `AGENTS.md` trigger there, so the main session gets request analysis without the analysis skill (0e11aab65)
- Add a hint to quote a draft manifest value starting with a reserved character (68ad46ef6)
- Add `metalbrain backlog create <category> <purpose>`, refusing an existing category (08ea582e4)
- Add `metalbrain backlog add <category> <title>` with `--sites`, `--why`, `--want` and `--done`, printing the new ID and writing nothing when the entry breaks the backlog file schema (08ea582e4)
- Change `metalbrain` commands other than `hook` to fail loudly, with a non-zero exit (08ea582e4)
- Add `metalbrain backlog categories`, `list [category]`, `search <keyword>` and `show <id>` (0cff831aa)
- Add `metalbrain backlog update <id>` with `--title`, `--sites`, `--why`, `--want`, `--done` and `--unset`, writing nothing when the entry breaks the backlog file schema (0cff831aa)
- Add `metalbrain backlog move <id> <category>`, keeping the entry's ID (0cff831aa)
- Add `metalbrain backlog close <id>`, deleting a category with its last entry (0cff831aa)
- Add `findRecord`, `listRecords`, `searchRecords`, `updateRecord`, `moveRecord`, `closeRecord` and `readRecordIndex` to the exports of `@auaust/engrenage/future/metalbrain/records` (0cff831aa)
- Add the `metalbrain` binary, whose Claude Code PreToolUse and PostToolUse hooks log each tool call with its duration, output size and dollar cost to `.ai/stats/<session>/<agent>.calls.jsonl` (7f61e8bc4)
- Add Claude model facts and prices, shipped as `@auaust/engrenage/metalbrain/models.json` (7f61e8bc4)
- Add `separator` to `argument` and `option` in `future/nexus/cli`, splitting each value given into items that `choices` check and `parse` maps one by one, and that help states (432ff8726)
- Change failing `metalbrain` hooks to report as a hook `systemMessage` instead of silently skipping the call log (bcc02c088)
- Add documentation of the exports of `@auaust/engrenage/future/metalbrain/instructions`, `@auaust/engrenage/future/metalbrain/facts` and `@auaust/engrenage/future/metalbrain/backlog`, their `constants` subpaths and the options of their functions (797393e38)
- Add a denial of a Bash call passing `metalbrain` an argument the shell expands, naming the single-quote fix (87ccd10a3)
- Change the shell guards to read ANSI-C `$'…'` quoted words as their text, and unquoted brace expansions and leading tildes as expansions (87ccd10a3)
- Change every record command's help to state that text arguments go in single quotes (87ccd10a3)
- Add documentation of the exports of `@auaust/engrenage/future/metalbrain/records` and `@auaust/engrenage/future/metalbrain/runtimes`, their `constants` subpaths and the options of their record and pricing functions (6018624b1)
- Add `metalbrain missing add|list|search|show|close|stats`, logging in `.ai/missing.yml` the capabilities agents built or worked around because the codebase or a dependency lacked them (4f209612f)
- Fix the gate reporting the suppressions of a moved file as new violations (8c9ad541a)
- Add a `debt` statement to namespace and domain declarations, `.namespace.json` and `.domain.json` included (17becaaed)
- Add each namespace's and domain's `debt` beside its purpose to the project maps (17becaaed)
- Add the `.namespace.json` `imports` field, granting a top-level namespace more namespaces of its own scope by name (061f01da5)
- Add a `kind` option to every built-in environment's options, naming the namespace kind its top-level namespace takes; unset, the kind named like the environment (ea88e49a1)
- Add `kind` to a top-level namespace's `.namespace.json`, overriding the config's and reporting `config-metafile-conflict` when both set different kinds (ea88e49a1)
- Change a namespace kind no `namespaceKinds` entry names to report as `unknown-namespace-kind`, replacing `unknown-environment-kind` (ea88e49a1)
- Remove `kind` and the namespace fields from `.environment.json` (ea88e49a1)
- Change `.environment.json` to be allowed beside a `.namespace.json` (ea88e49a1)
- Add the `namespaceKinds` config input, replacing a contributed namespace kind's `imports` or `inward` from the config or a preset (c43fd9ee5)
- Add `entries` and `variants` to namespace kinds, stating which namespace holds the package entries and which holds test variants with their markers and grants (4f7503ce3)
- Add the `TestVariant` type to `@auaust/engrenage/extensions` (4f7503ce3)
- Add the `namespaceKinds` slot, holding the boundary facts (`level`, `structure`, `layout`, `code`, `imports`, `inward`) each top-level namespace takes from the kind named like it (8f254e6e1)
- Change `environmentKinds` entries to keep only `name`, `languages` and `tsconfig` (8f254e6e1)
- Add `createNamespaceKindPreset` and the `NamespaceKind`, `NamespaceKindPreset`, `NamespaceRelation` and `InwardPolicy` types to `@auaust/engrenage/extensions` (8f254e6e1)
- Add documentation of the commands, run settings and constants of `@auaust/engrenage/future/nexus/cli`, the options of its declarers, and the structure report types (742a9caa5)
- Add the `future/nexus/cli` entry exporting the command definers, `createProgram` and `runProgram` (2361c51bb)
- Add the option for a program run to name its own debug variable (2361c51bb)
- Add the help of nested commands with `help <group> <command>` (2361c51bb)
- Change `help` to name the group in which it finds no command (2361c51bb)
- Add `describeHelp` and `helpEntry` to render a program's help from its command declarations as report entries (e007a1f38)
- Change `help [path]` to resolve as a reserved command requesting the help of that path (e007a1f38)
- Add suggestions of the closest name on unknown commands and options (e007a1f38)
- Change a negative number spanning a declared short flag to be taken as one argument, unless every flag it spans is declared (aa9930765)
- Change an unknown option matching one of a nexus command's positional arguments to be named as positional, with the command's usage line (8bb783acb)
- Add `createReporter`, `readReportText` and `renderDenseEntry` to the exports of `future/nexus/cli` (9cdec9973)
- Add `origin` to option resolvers, naming the layer each input value came from (90ab58902)
- Add word caps for each authored Claude rule loaded through `paths` in `.engrenage/word-caps.json`, as `rule:<path under .claude/rules>`, seeding missing caps and leaving rules sync generates uncapped (aa6eb92bb)
- Add an `owner` field to pending log entries, naming the issue, backlog entry or task they belong to: `pending add` requires `--owner`, earlier entries stay valid without one (d117e6b2a)
- Add the `--owner` filter to `pending list`, and `owner:<value>` to `pending search` (d117e6b2a)
- Remove `tap` and `merge` from the pending commands (d117e6b2a)
- Change the hint on a similar pending entry to name `close` instead of `merge` (d117e6b2a)
- Change each issue's facts and decisions to be held in its **Facts** and **Decisions** sections, each fact with its source and each decision with its premise (720ad5196)
- Change the instructions to record facts on backlog entries and discarded solutions, and to keep premises and sources when meeting word caps (720ad5196)
- Change the instructions to write no harness memory, recording the conflict or gap it would patch as a backlog entry or an instruction change (720ad5196)
- Change the instructions to judge architecture against the Compass and facts first, and decisions only while their premises hold (720ad5196)
- Change the walk's consultant to revise a cheap decision a finding defeats, and set aside only the work resting on a costly one (720ad5196)
- Add a walk record in `.ai/handoffs/` for the user's end-of-walk review, which no agent deletes (720ad5196)
- Change the instructions to settle a missing premise before work starts, by dispatch mode: the main session asks, a dispatcher settles it before dispatching, a dispatched agent infers it and marks it inferred or stops when it would shift its whole work (fb819c515)
- Change the instructions to name the user as a decision's basis only when the user asked for it or approved it as the only premise found, and as the source of the facts they supply (fb819c515)
- Change the instructions to weigh every record and statement by its basis: facts and instructions bind within their scope, decisions while their premise holds, chat statements only when framed as binding (27af7f8d3)
- Change the instructions to rank the Compass, then the task's goals and constraints, above project and shared instructions, letting a task override a project rule only where the user stated the conflict (27af7f8d3)
- Change the instructions to verify the premises work stands on and state a suspected misreading before building on it (27af7f8d3)
- Change the instructions to weigh choices by cost of reversal and reach, and mark provisional choices for their dependents (27af7f8d3)
- Change the instructions to size every dispatch brief to one agent's worth and state that every brief needs a thoroughness level (27af7f8d3)
- Change walked leaves to route to the agent `walk check` names (7551aeabd)
- Add the description of the two `problem` shapes and **Leads** to the issue-drafts rule (7551aeabd)
- Add an optional **Leads** section to Problems, exclusive with **Steps**, with **Tests** required only alongside **Steps** (7551aeabd)
- Change a worker to be denied a Problem without **Steps**, and a debugger one with them (7551aeabd)
- Add each ready issue's agent to `planning walk check` (7551aeabd)
- Change a fresh Problem draft to hold both **Steps** and **Leads** with guiding comments, which `check` ignores (7551aeabd)
- Add the `program` role: a scripts program's `program.ts` default-exports it, its `executable.ts` imports that file and launches it (70430f20a)
- Change scripts to be found by the files of the scripts environment's `program` and `executable` roles (70430f20a)
- Change the `executable` option of `directorySource` to be optional, mounting only directories holding its `entry` without it (70430f20a)
- Add the `agents.compass` option, stating what the project does (8740eb348)
- Add the `compass` section rendering it into `AGENTS.md`, which init adds by default (8740eb348)
- Add a sync report of a project whose agents lack a Compass (8740eb348)
- Change the project map to omit its Test files section when no namespace declares test variants (5ebbdf840)
- Add `engrenage run <script>`, running a program a directory of the scripts environment holds (fdde74c2a)
- Add `engrenage <script>`, running a project script when no engrenage command has its name, the scripts listed in `engrenage --help` (fdde74c2a)
- Add the `programs` layout, the scripts environment's default: each top-level directory's `program.ts` default-exports a program, its optional `executable.ts` imports it and hands it to `launch`; a directory without one is a domain the programs share (fdde74c2a)
- Change `--help` and usage errors to keep listing every other command when a command mount fails to load, reporting its error beside them (fdde74c2a)
- Add documentation of the root `@auaust/engrenage/constants` exports and the project and workflow exports lint reported undocumented, shortening their docs over budget (6321326be)
- Add the `@provisional` doc tag, marking a choice in trial with what it probes and what decides it (46fcfe2d2)
- Change the instructions to settle implementation choices that keep behavior, contracts and architecture, asking the user only about the rest, each question stating its origin, stakes and the basis of its recommendation (2e02a185c)
- Change the instructions to continue the task in progress after answering a question (2e02a185c)
- Change workers to stop when no placement holds their code without architectural debt (2e02a185c)
- Add a repeatable `--keywords` option to record `add` commands, widening the similar-entry hints without writing the keywords to the entry (652dc5e61)
- Add chained invocations of any record commands in one metalbrain call, separated by `--next` (c4d663395)
- Add `metalbrain friction|discarded|pending|missing update`, replacing fields of a log entry (850420ca4)
- Add `metalbrain backlog relocate <old> <new>`, rewriting the backlog sites naming a moved file or directory (850420ca4)
- Change the `show` and `close` commands of every record kind to take several IDs, closing nothing and naming every unknown ID when one is unknown (850420ca4)
- Change `metalbrain show`, `backlog show` and each log's `show` to print as the search's thin tree, each entry headed by its ID and title with its other fields under it (2572f1e69)
- Change `backlog list`, each log's `list` and kind-scoped `search` to print as the same tree of kinds and categories (2572f1e69)
- Add a `facts` field to backlog entries and discarded solutions, set by repeating `--facts` on `add` and `update`, each fact one line of at most 25 words outside the entry's word cap (456ee2c25)
- Change `backlog update --unset` to accept `facts` (456ee2c25)
- Change `show` to print facts, and `list` lines to leave them out (456ee2c25)
- Change the help of the `metalbrain` record commands, `search` and the top-level program to state only what callers cannot infer (c2b1f39b4)
- Change metalbrain `show`, `close` and `tap` commands to accept comma-separated IDs (8bc7af954)
- Change a metalbrain ID or reference list left empty once split to be rejected as a missing argument (8bc7af954)
- Change agents to record a missing capability for each piece of generic logic they write or work around lacking (c1e1d9c4e)
- Change the instructions to teach agents one command pattern for every record kind: `add`, `update`, `tap`, `merge`, `search`, `list`, `stats`, `show` and `close` (c1e1d9c4e)
- Change agents to tap a known entry instead of adding one, and to act on the backlog entries the commit gate lists as related (c1e1d9c4e)
- Change the instructions to count every agent log among the records git commits with the next task, and to curate missing capabilities like friction (c1e1d9c4e)
- Change `metalbrain search` results across kinds to paint as a tree of kinds, then categories, each entry line without its kind or category (16e0ec410)
- Change the commit-msg gate's related backlog entries to paint as the same tree (16e0ec410)
- Change a record site to be accepted as `<path>` as well as `<path>:<line>` (3833e583b)
- Change the instructions to leave agent records for the next commit, never committing them alone unless a handoff is sent (4b4bce772)
- Change pending agent records to be stashed around the cherry-picks of agent work instead of committed first (4b4bce772)
- Add an opt-in `reference` environment for the documentation of outside platforms, walked with one domain per platform (58f7b5ab8)
- Change agents to write outside-platform documentation in the `reference` environment where a project enables it, instead of filing it as issues (ee6fb3903)
- Change the agent ban on READMEs and `docs/` to cover only documentation of the project's own code (ee6fb3903)
- Change dispatchers to brief a report path for every dispatch and resume whose report they expect to exceed three lines (2414177dd)
- Change the request analysis steps to move out of `AGENTS.md` into a shared `request-analysis.md` the main session and the planning, shape, analysis, debugging and instruction-writing skills load (c0dbefc44)
- Remove from `AGENTS.md` the import-alias placement rule lint already enforces (c0dbefc44)
- Change a role's `file` and `companions` to take globs with `<domain>`, `<Domain>`, `<name>` and `<Name>` placeholders instead of described resolver functions (730a692b2)
- Change `structure.effects.modules` to take a record only, no longer a function (730a692b2)
- Change a role's `rules` to take only rule entries, and role rules to come through the `roleRules` option of `defineEslintConfig`, by role name (730a692b2)
- Remove the `RoleFileResolver`, `RoleCompanionResolver`, `RoleModule`, `EffectModuleResolver` and `RoleRuleModule` types, and the `tool` field of role rules (730a692b2)
- Change `RoleRuleLoader` to export from `@auaust/engrenage/eslint` instead of `@auaust/engrenage/extensions` (730a692b2)
- Add `languages` to `roles` contributions: a role preset is a default of a top-level namespace only when an environment placed on it selects one of them (341c14635)
- Change the built-in role presets to default only in namespaces whose environments select `typescript` (341c14635)
- Add a fourth `modules` argument to `defineRoleRule` rules, resolving module paths and import specifiers to their entity, role and domain included (02a2a122e)
- Add the `ModuleResolver` and `ImportEdge` types to `@auaust/engrenage/eslint` (02a2a122e)
- Add a `debt` statement to role contracts, `workspaces.globs` entries and `.workspace.json` (c9a1be504)
- Add each role's and workspace's `debt` beside its purpose to the project maps (c9a1be504)
- Add the `--timings` run option, printing how long each phase of a run took, with the measures commands record, at any verbosity but `--silent`; `--debug` prints them too (92bd60c2f)
- Change the run's timings to list the stages and steps of `engrenage gate --timings`, nested under the gate (92bd60c2f)
- Change lint and the import cycle check to resolve `#…` imports from the alias table of the importer's workspace, and its package name as the importer's own (d26ae43f6)
- Add the `aliases.scopes` config key, holding each scope's alias table relative to that scope (d26ae43f6)
- Add `scope: "scoped"` to file resources, locating them in each workspace whose extensions own them, at paths under the workspace's directory (3671b1fc6)
- Change Shopify theme Vite assets and static directories to be located in each workspace (3671b1fc6)
- Change namespace kinds and environment presets to resolve per scope, from the extensions active in it (e3230b7ab)
- Change the root's environment presets to stay available to workspaces inheriting its registrations (e3230b7ab)
- Change `namespaceKinds` overrides to accept naming a kind any registered extension contributes, active or not (e3230b7ab)
- Add reports in `engrenage batiment map --check` of workspaces inside a root environment, named after one or nested in another workspace (3687c9025)
- Change shaped work to be reviewed against its brief and its issue's outcome sections, adding missed `@debt` markers once the work reaches the main checkout (dc129001a)
- Change the shape skill to dispatch a split issue's remaining work without naming **Steps** (dc129001a)
- Change the instructions to state the backlog entry budget as ~100 words (dc129001a)
- Change shaping to settle what its direction decides and keep publishing and dispatching, asking the user only what that direction leaves open (927349b75)
- Change shaping to start a plan draft without asking when shaped work grows, with its facts and decisions in **Facts** and **Decisions** (927349b75)
- Add the review of a walk record in a shaping session, keeping the record in place (927349b75)
- Change analyses to hold decisions while their premises hold, and to report a finding against a premise with the decision it supports (927349b75)
- Change the instructions to name the meaning read in a request, and any reading an analyser doubts (927349b75)
- Add the `@shared-body` agent directive, inlining a shared file's rendered body into skills, agent bodies and other instruction fragments (e792bf6b4)
- Change hook shell checks to resolve `for` loops over literal words, so issue views, GitHub writes and hook bypasses inside them are caught (2eddc48c6)
- Change the Shell section to ask for POSIX sh commands (c24a6058c)
- Remove the Shell rows and `eslint:fix` clause the shell-trap hook enforces (c24a6058c)
- Change the instructions to restore the single-paragraph commit body rule (c24a6058c)
- Change the implement skill to name every worker report opening (c24a6058c)
- Remove the refusal of Claude Bash commands that pass an unquoted glob (fb6ba4826)
- Add a refusal of Claude Bash commands passing an unquoted glob, a word starting with `=`, `sed -i` without `''`, `timeout`, or `pnpm engrenage eslint:fix` without files, with the fix in the message (1e7dfc8fe)
- Change Claude Bash `git` and `gh issue` commands using zsh-only syntax to be denied, asking for POSIX sh, instead of let through unchecked (adaff3668)
- Add the sealed `shipped` namespace kind, for package files read at runtime and never imported (74308a273)
- Add to the project map's test files table the namespaces the tests namespace may never import (74308a273)
- Change the `shopify-app` preset to treat each Shopify extension's `manifest.json` as generated (b38df955c)
- Change the `shopify-app` preset to include each Shopify extension's `shopify.d.ts` in its tsconfig and list it as generated (9995f0cbd)
- Add the `shopify-extensions` environment to the `shopify-app` preset, registered in each `extensions/*` workspace on its `src`, writing each extension's `tsconfig.json` with Preact JSX and `@shopify/polaris-types` (76b6aa6c4)
- Add `merge <new-id> <kept-id> [--note <text>]` to the backlog, friction, discarded and missing commands (12b9b3c2e)
- Add a list of up to three similar entries of its kind after `add` prints a new entry's ID, each with its merge command, asking to merge into the one recording the same thing (12b9b3c2e)
- Add a warning in the agents' commit-msg gate about up to three backlog entries related to the message, a staged `@debt` statement or a staged file (12b9b3c2e)
- Add the optional `title` field to `RecordKind`, naming the field a merge's default note reads (12b9b3c2e)
- Change sync to generate one root entry for a namespace spanning several directories, in its first directory, re-exporting only that directory's public domains (7069af585)
- Change sync to keep a hand-written domain entry when the domain has no `index.ts` (7069af585)
- Change the instructions to steer every agent to the smallest step that meets the current need while keeping the ideal reachable (4e29dca73)
- Add the spec issue shapes to the issue-drafts rule: **Done when** as the outcome, **Provides**, **Fix** and optional **Tests**, without **Steps** or `Checkpoint:` lines (e6d92fbff)
- Add nested and parallel split coverage to the issue-drafts rule (e6d92fbff)
- Add a shared Steps migration file the planning and shape skills load to convert issues still holding **Steps** (e6d92fbff)
- Change the worker to design placement, helpers, reuse and internal shapes, stopping only when the outcome or a contract it does not own must change, and to report the shapes it fixes and discoveries affecting sibling work or the plan (1d3a2d63a)
- Change the worker to run at `medium` effort for every complexity, dropping the Codex `worker_medium` profile (1d3a2d63a)
- Change a problem's **Fix** to be set exactly when its cause and fix are known (1d3a2d63a)
- Change the worker to check an issue with `planning issue check` before implementing it, stopping with the findings when it fails (1d3a2d63a)
- Change the planning skill to write spec issues: inner passes write **Done when**, **Tests** cases and **Provides**, and readiness checks the outcome and stated contracts instead of **Steps** (05449421a)
- Change planners and the consultant to split, merge and reorder items freely while the plan's **Goal**, **Done when**, Model sections and **Decisions** stay (05449421a)
- Change the consultant to settle scope stops by organisational or spec change and split items on a budget stop (05449421a)
- Change the issue-drafts rule to describe a segment's **Done when** as what the rest of the plan requires from it (05449421a)
- Add a Steps sweep mode converting issues still holding **Steps** for the user's review (05449421a)
- Change the walking, merging and shape skills to review a leaf by one shared set of criteria: **Done when**, stated contracts, **Tests**, siblings, reuse, correctness and the changeset, listing every finding before sorting it as a leaf or plan finding (333f45337)
- Change the merger to limit its fixes to mechanical, behaviour-neutral edits inside the leaf's diff, sending plan findings to the consultant and checking a plan's **Done when** at its close (333f45337)
- Change the walker to send a budget-stopped leaf's remaining work to the consultant to split instead of dispatching a successor (333f45337)
- Remove reshape: the consultant reorders waiting issues around one left set aside (333f45337)
- Remove `Checkpoint:` lines from walker briefs, reviews and **Housekeeping** (333f45337)
- Change the integration merger to run at its default effort (333f45337)
- Add the foundation, support and binding concepts to the structure instructions (627ac71f1)
- Change structure findings to report as diagnostics instead of failing the config load (1620f7403)
- Change a metafile to override a structure field or node kind a preset sets (1620f7403)
- Add a report of a namespace metafile under a namespace whose children are domains (1620f7403)
- Change a structure path the config input declares as a namespace or a domain to override the other kind a preset declares, dropping the preset's entry instead of failing (f61238954)
- Change the extension types `EnvironmentStructure` and `EnvironmentFileNames` to `NamespaceStructure` and `NamespaceFileNames` (611110e69)
- Change the `environment` field of `RoleLocation` and `StructureDiagnostic` to `namespace` (611110e69)
- Change the `environment` import boundary cause and its lint message ID to `namespace` (611110e69)
- Change the generated project map to name top-level namespaces as namespaces (611110e69)
- Change issue **Facts** and **Decisions** to accept a short lead paragraph, `###` subsections with their own short lead, numbered lists and lists nested in an entry (df2699719)
- Add a refusal of prose after an entry, a second lead paragraph, an overlong lead and a subsection without entries in issue **Facts** and **Decisions**, each with what to rewrite (df2699719)
- Change the issue-drafts rule to allow that structure, recommending numbered lists so entries can be cited (df2699719)
- Add a warning to generated subagents once their context outgrows their brief's token budget, logging each warning under the agent stats (6331641f3)
- Change `agents.subagentCacheTtl` to default to `5m` (16479e03e)
- Fix the gate's suppression check rejecting the suppressions of a file moved without staging (04f2d9f69)
- Add the `@effect <level>` doc tag and the `@pure`, `@printing`, `@confined`, `@observing` and `@effectful` shorthands, declaring a symbol's invocation level (c3ea08b49)
- Change `auaust/import-effects` to hold a tagged function's own body to its tag, report a tag above its role's invocation ceiling, and charge invoking a tagged binding its tag (c3ea08b49)
- Add the option for a `docs.tags` contribution to load a function of the config resolving its declarations (c3ea08b49)
- Fix the thoroughness hook approving the tool call it warns about, so Claude Code still asks for permission (3bf46d0be)
- Add documentation of the constants of the tool entries other than ESLint, such as `@auaust/engrenage/git/constants` and `@auaust/engrenage/typescript/constants`, and of the options of their config builders (2cf0ab644)
- Remove the `inherits` option of environment tsconfigs (efa68c653)
- Change the tooling files to be written into their own `tsconfig.tooling.json`, apart from `tsconfig.scripts.json` (efa68c653)
- Fix lint boundary checks and the import cycle check missing `.tsx` modules imported through a `#` alias or an extensionless relative path (da1cb518c)
- Fix `#` alias fixes and domain surfaces skipping `.tsx` modules (da1cb518c)
- Change `engrenage typecheck` and the gate's typecheck step to fail on type errors a change in another environment causes (635e0dd41)
- Change an inactive extension's commands to be listed apart, from `--verbose` only, each with how to activate it, instead of warning on `--help` and on unknown commands (1f4c8e565)
- Add suggestions of unavailable commands for a close unknown name (1f4c8e565)
- Add a `check` to `commandMount`, reporting a command unavailable with its reason without loading its declaration (1f4c8e565)
- Add agent runs that never fired a stop event to `metalbrain agents stats` (ccb6eff6e)
- Fix `defineViteConfig` failing with several `src.dirs`: Vite's `root` falls back to the project root unless a native config layer sets it (3b6fae647)
- Change the Vitest config to load with the native loader whenever Node strips TypeScript types (f3e04fe8d)
- Add each open task's and problem's Model sections, from its header line and **Provides**, to `planning walk check` (7d888d5aa)
- Add a flag in `planning walk check` on each open **Planning** due once every issue ordered before it closes (7d888d5aa)
- Add a `word-budgets` sync check capping each Claude role's words loaded at start in `.engrenage/word-budgets.json`, seeded on first sync and lowered as roles shrink (f9f570ad8)
- Change the instruction-writing skill to delete before adding, keep only rules against a named failure, weigh prose beside checks, and keep every role it touches under its word budget (f9f570ad8)
- Change workers to commit a checkpoint before spreading a settled step across many files, and callers to review and drop their work from the dispatch base without resetting unheld commits (87328dd47)
- Change walks and shape to default to one agent changing files in flight, running read-only agents and inner planners side by side only when independent and worth their cost (87328dd47)
- Change the instructions to keep instruction changes to the `writer` agent or a consenting main session, other dispatched agents reporting them instead (87328dd47)
- Change sync to write each workspace's `#…` alias table into its own `package.json` `imports` (d0ed20260)
- Fix import sorting of workspace tsconfig path aliases (4deda7721)
- Change a Vite or tsdown config defined in a workspace to build with that workspace's config: its own output directory, root directory and build options (8d1944388)
- Change a workspace to get the JSX settings of the environments its workspace dependencies expose (36def9c56)
- Change workspace exports to include the public modules in extensions an environment's language options add, such as `.tsx` with `typescript({ tsx })` (364cade2f)
- Change the structure diagnostic codes `workspace-in-environment` and `workspace-environment-name` to `workspace-in-namespace` and `workspace-namespace-name` (7751f6884)
- Change sync to write the `exports` of each unpublished scope a workspace declares as a `workspace:*` dependency, so the workspace imports its public modules by package name (6ea711d2b)
- Add a workspace's `purpose`, declared on its `workspaces` glob or its `.workspace.json` (6dad96161)
- Add a refusal of a workspace import into another scope by relative path or `#…` alias, by package name without a declared dependency, or onto a subpath the target does not export (0913774a2)
- Change each workspace's top-level namespaces to be walked with its own config, so its aliases and package exports follow its structure and its `aliases` options (cfb1e8200)
- Change workspace tests to run with the root `defineVitestConfig` options, except `setupFiles` (23cd0e09c)
- Change workspace tests to run with the Vite config of the workspace's own `vite.config.ts`, plugins included (23cd0e09c)
- Change root test runs to stop applying a workspace `vite.config.ts`'s `test` option (23cd0e09c)
- Change workspace tsconfigs to clear the inherited `paths`, so a workspace resolves only its own `#…` imports (26d7f38ac)
- Change sync to remove a tsconfig `compilerOptions` entry once it leaves the config, and `sync --check` to fail while it remains (26d7f38ac)
- Change writers to apply form rules for examples, parentheticals, rationale clauses, framing sentences and hedges, run `metalbrain agents hints` on their change and suggest a review to their dispatcher on a large change or the last of a series (3df41821d)
- Change dispatchers to run a fresh read-only writer review of the diff a writer suggests reviewing (3df41821d)
- Change writers to put their review suggestion in their final message and weigh hints only on lines their own change wrote (fdff8ca91)
- Change dispatchers to review a writer's committed range and raise findings needing a behavior decision before briefing a writer to apply them (fdff8ca91)

## 0.17.1

### Patch Changes

- Change `publish` to render issue references in draft titles, `claim` to localize them, and checks to check them like body references (5071ad7dc)
- Fix the Lefthook gate commands failing merges and commits under pnpm's `verifyDepsBeforeRun` when the operation changes a package version (79f72493a)
- Fix the first sync without a record failing on a collision with imports a pre-0.17 sync generated as plain strings: it adopts them (4f1e43078)

## 0.17.0

### Minor Changes

- Change the generated `src` aliases of a bundled `src` to resolve `.tsx`, `.mts` and `.cts` modules (a8b5ece05)
- Remove generated `src` alias entries from tsconfig `paths`, keeping bundler aliases (a8b5ece05)
- Change agent hooks to run through the new engrenage-hook bin, one settings entry per event (2e18dd310)
- Change agents to keep working when a hook cannot load or run, with a message naming the fix (2e18dd310)
- Deprecate engrenage agents claude hook and engrenage agents codex hook: they run no check and ask to sync and restart the session (2e18dd310)
- Change `sync` and `init` to keep hand-declared `package.json` `imports` and tsconfig `paths` entries (f4bf0f5ee)
- Change sync to delete generated `imports` and `paths` entries whose alias is gone, bundler aliases included (f4bf0f5ee)
- Add a `sync` failure on a hand-declared entry whose key an alias generates with another target (f4bf0f5ee)
- Add the generated alias keys to the committed `.engrenage/sync.json` (f4bf0f5ee)
- Change defined globals to be written into src/env.d.ts, included in the tsconfig of the tests and of every environment importing src (475cb9a04)
- Remove typescript.envFile and the defines option of environments: src/env.d.ts holds the defined globals (475cb9a04)
- Change every generated tsconfig to include a root global.d.ts (475cb9a04)

### Patch Changes

- Add a material-neutral analysis method as a shared skill file, read by the analysis, debugging, planning and shape skills (90bd88680)
- Change the analyser to take any material, outside texts and tool comparisons included (90bd88680)
- Change a subagent's report to follow the order of a dispatch brief's facts wanted back (90bd88680)
- Change the shared backlog to install the analysis skill and its `analyser` agent (71bbb3be9)
- Change the curation skill to run in the main session, delegating note, log, debt and triage matching to read-only analysers (e83405880)
- Remove the `curator` agent; sync deletes its generated Claude Code and Codex files (e83405880)
- Change issue dispatch to block only on open Planning or Questions sections of the direct parent, not of higher ancestors (05a32b8a5)
- Change `planning issue check` to fail on drafts missing required sections, a segment's sub-issues or a single-line header, as `publish` and `planning walk check` reject them (623ce9b14)
- Change `planning issue check` to resolve draft references and parents against every local draft (623ce9b14)
- Change `eslint:fix` and `eslint:suppress` to run from the project root, so linting files from a subdirectory prunes only their suppressions (8ddd759fd)
- Change `eslint:suppress --prune-suppressions` to work without `--suppress-all` (8ddd759fd)
- Change `planning issue` commands to fetch the GitHub snapshot when `.engrenage/github.json` is absent (1ad81a9b7)
- Change agents to log friction from transient failures and tracked defects, and to add missing lines before each final report or turn end (eaa11d4b9)
- Change a failing gate's output to lead with the names of the failing steps, then failures, then warnings (af1e923f3)
- Change `structure --check` in the gate to report only the violating directories and import cycles, not the whole tree (af1e923f3)
- Fix engrenage-hook checks loading a dependency's config from inside `node_modules`, or the main checkout's from a worktree (f0d0a19bf)
- Change agents to keep working when engrenage-hook gets an unknown runtime or event, with a message naming the fix (ce53c316a)
- Change Codex sessions started in a workspace to run the root's engrenage-hook (769521b7f)
- Remove illustrative case lists from the analysis method, the analysis skill and agent descriptions, and the curation triage brief (a8a18729f)
- Change the instructions to bar illustrative examples, including cases a brief gives as context, and add an example catch to the writer's cold read (a8a18729f)
- Change a workspace `name` to accept a literal when its glob has no wildcard (7950658f2)
- Add an `assert` option to `declareRecord`, checking the resolved record (7950658f2)
- Change the Prettier layout plugin to join only overload signatures of the same function (2479635f0)
- Add `assertResolved` to `declareRecord` to check the resolved record (84db8dd85)
- Fix the library publish workflow's release step failing when `changeset version` formats the changelog under pnpm's `verifyDepsBeforeRun` (0d1ea76bd)
- Remove! the instructions rule; sync deletes its installed copy (92455e339)
  - Migrate: delete each `@reference` block naming `rules/instructions.md`, and `.claude/rules/instructions.md` once it holds nothing else
- Change `auaust/import-specifiers` to name the unclassified directory as the cause of an unknown path, instead of suggesting an editor reload (1fa8b05cb)
- Add pnpm's `verifyDepsBeforeRun: error` to the synced `pnpm-workspace.yaml`, so every pnpm run fails on a stale install (e1b3ced40)
- Change config loading to find the workspace root's config from a pnpm workspace package (5d4efdddc)
- Change the instruction-writing rules to live in the instruction-writing skill instead of the instructions rule, leaving the rule as a pointer for instruction files only (cf95d41e5)
- Change the writer to take any request about instructions, derive the rule its cases imply and decide where each rule loads, and audit instructions read-only (cf95d41e5)
- Change issues and backlog entries about instruction changes to ask for the concern, behavior and cases instead of drafted wording (cf95d41e5)

## 0.16.1

### Patch Changes

- Change the user-facing change that needs a changeset to be defined as one altering what a published package gives its users (d9bd1d166)
- Change the shape and walking skills to check each reviewed change for its changeset, the shaper adding a missing one and the walker returning it to the agent (d9bd1d166)
- Change the writer to add the changeset its instruction changes need (d9bd1d166)
- Add a hint after sync and init at the default rules of active extensions a project lacks, with the command installing them (052eaf07d)
- Change the fragment files check to name that command when a missing file is such a rule (052eaf07d)
- Remove instruction examples that add no meaning to their rule (4f600ea2e)
- Change the instructions to state as rules what the remaining reach and verification examples carried (4f600ea2e)
- Change shape writers to run in a pool of their own, one at a time by default (4f600ea2e)
- Fix `sync` and `sync --check` failing in installed packages on the `package` target (b4c4af7e7)

## 0.16.0

### Minor Changes

- Change! the name of the `issue-implementation` skill to `implement`, migrating installed copies (1773bd908)
  - Migrate: rename `.claude/skills/issue-implementation` to `implement` and rewrite each `@reference` marker naming `skills/issue-implementation.md` to `skills/implement.md`
- Change the worker to implement a GitHub issue, a local issue draft, a caller's brief or a request the user invokes it with (1773bd908)
- Change the `implement` skill to install without the GitHub planning extension (1773bd908)
- Change a user-invoked implementation to commit at each coherent state, and a dispatched worker to leave its work to its caller outside `Checkpoint:` lines (1773bd908)
- Change! every agent instruction fragment to ship under `@auaust/engrenage/metalbrain/<kind>/`, replacing `agents/<kind>/` and `extensions/<name>/agents/<kind>/` (a195b5eda)
  - Migrate: rewrite each `@reference` marker naming `@auaust/engrenage/agents/<kind>/` or `@auaust/engrenage/extensions/<name>/agents/<kind>/` to `@auaust/engrenage/metalbrain/<kind>/`, and move the snippets of `agents.snippetsDir` at those paths alike
- Change sync to rewrite `@reference` markers naming the former locations (a195b5eda)
- Add a warning about each `agents.snippetsDir` snippet still at a former location (a195b5eda)
- Add the `extension` frontmatter key, gating a shipped fragment on an active extension (a195b5eda)
- Change an extension package's fragments to be read from its `./metalbrain/<kind>/*.md` exports (a195b5eda)

### Patch Changes

- Add supporting files to agent skills, reached through a path rendered per runtime (bc789358d)
- Add `agents dispatch <directory> --client <runtime> --agent <name> --brief <file> [--effort <level>]`, running an agent headless in another checkout through the named runtime's client, under that checkout's own instructions, agents, hooks and settings, and printing its session id and final report (a0bfdf6ae)
- Add `agents dispatch <directory> --client <runtime> --resume <session> --brief <file>` to resume a dispatched session (a0bfdf6ae)
- Change the stop of a Claude session running a gated agent to be gated, as a headless dispatch does, like a gated subagent's stop (a0bfdf6ae)
- Change the analyser to only report its findings under a read-only brief (f86c699d5)
- Change the analyser's default effort to medium (f86c699d5)
- Add dispatching the analyser from skills (f86c699d5)
- Change chat handoffs to be written inside a Markdown code block (f86c699d5)
- Fix Codex dispatch rows hiding the skill's trigger (ea1562917)
- Fix Codex dispatch brief guidance contradicting the walking skill (ea1562917)
- Add a check of a worker or debugger brief whose first line is `Draft: <absolute path>` against that local draft in the dispatching checkout's `.ai/issues/`, as `planning issue check` checks drafts, denying it with the findings (1773bd908)
- Change worker briefs to be allowed naming neither an issue nor a draft (1773bd908)
- Add a denial of a worker or debugger brief whose `Issue:` or `Draft:` line is not its first line (1773bd908)
- Fix sync reinstalling extension default rules on every sync (5ee878b61)
- Remove an extension's rules when it turns off (5ee878b61)
- Fix active extensions' skills leaving the Codex dispatch table after adding agent rules (17e6a3fd1)
- Fix a removed extension rule block leaving blank lines behind (17e6a3fd1)
- Fix `agents check` and `sync` reporting a synced skill as conflicting when formatting changes its rendered body (ae3e03c46)
- Change staged changes to be formatted before the `sync.done` hook runs (ae3e03c46)
- Fix former instruction references under an extension whose name holds an `agents` segment staying unrelocated (62574c0cd)
- Add @extension and @file blocks gating instruction fragment text (09db09586)
- Add a `sync --check` failure when an installed instruction fragment references a missing project file (10f2c3b72)
- Change agent runtime skill and agent directories to be read from their runtime contribution (2ebae136c)
- Add a rejection of a contributed agent filler named after a built-in one (2ebae136c)
- Fix the issue tree check collapsing a closed issue whose subtree holds the next issue (24389d30f)
- Add `engrenage link` to link a registered repository's installed package to its local checkout without changing tracked files, with `--remove`, `--restore` and a listing of each link's state (efbc51f93)
- Add a sync check failure when an install repoints a linked package away from its checkout (efbc51f93)
- Change `walk check`, `issue check` and the worker dispatch hook to read linked checkouts at `HEAD`, an explicit `--checkout` winning (efbc51f93)
- Change engrenage, and the tools it starts, to run on a linked checkout's sources instead of its build (efbc51f93)
- Change issue drafting, walk and planning-sheet instructions to load only while GitHub planning is active (07486f974)
- Change the issues rule and the debugging, analysis and curation skills to fall back to the backlog without GitHub planning (07486f974)
- Change the instructions to fall back to the instructions rule when no `writer` agent is installed (07486f974)
- Change sync to install the default rules of active extensions (07486f974)
- Add the `shape` skill, invoked by the user to shape an unclear idea in the main session while agents investigate it and implement what is settled (9d3fc256c)
- Add the `worktree-dispatch.md` and `linked-checkouts.md` shared skill files, holding the lifecycle of dispatched agents and the work in linked checkouts, including linking one (8bd9dde15)
- Add shared skill files to the exports as `@auaust/engrenage/metalbrain/shared/*.md` (8bd9dde15)
- Change the walking skill to reference them instead of stating that lifecycle itself (8bd9dde15)
- Add `<!-- @shared-file <file>.md -->`, letting agent skills reference shared files, installed beside each skill referencing them (5296f718c)
- Remove shared file copies a skill no longer references (5296f718c)
- Fix `@skill-file` staying unfilled in a snippet overriding a skill fragment (ae0bdc445)
- Add the sync of a skill's supporting files, shipped in a directory named after it, beside its `SKILL.md` for each preferred runtime, removing those whose source is gone (244ec0af3)
- Change `agents check` to report missing, drifted or stale supporting files (244ec0af3)
- Add a sync failure on supporting files of a skill declaring an agent (244ec0af3)
- Change `@reference` blocks to be filled in every Markdown file of skill directories by default (244ec0af3)
- Change the cross-repository walk protocol to live in `walking/cross-repository.md`, read only when a walk meets a foreign leaf or a linked defect (244ec0af3)
- Add a `build.sourceExports` option adding a `source` export condition that resolves each built entry to its source file, dropped from the published manifest (843d00033)
- Change the `engrenage` command to run from its sources when Node runs with `--conditions=source` (843d00033)
- Change the Claude session `Stop` hook to skip without starting pnpm when no agent stops (9ae757e99)
- Add `--checkout <repository>=<directory>[@<ref>]` to `planning walk check` and `planning issue check`, counting that checkout's unpushed `Closes` and `Towards` commits for its repository's issues (6af9c79f2)
- Change issue checks to count the current directory's commits for its own repository's issues, whichever repository is walked (6af9c79f2)
- Change `planning walk check` to list each checkout read, and its ref, at the top (6af9c79f2)
- Change `planning walk check` to print a closed issue as one line, counting its closed sub-issues instead of listing them, and warning of any open one (e626d3b81)
- Change `planning walk check` to exit with 0 and print `Next: none, walk finished` once the walked issue is closed, keeping exit 1 for a stuck walk (00861164c)
- Change walked leaves of another registered repository to route to its linked checkout, reviewed and committed there (838ed23fb)
- Change workers to stop on a defect in a linked repository's code, and debuggers to file it there as a `problem` sub-issue (838ed23fb)
- Change the walking skill's agent limits to list only the agents the walker dispatches (3fb205f93)

## 0.15.0

### Minor Changes

- Change the `adapters` role preset to rank `effectful`, so projects drop their `adapters({ effects: … })` override (e651b40ab)
- Add reports of runtime imports of unranked roles from adapters (e651b40ab)
- Add an `autonomous` walk mode: the consultant settles questions with a sensible default and the walker sets aside what it cannot settle, without asking the user (cb0da4c21)
- Change the integration merger to review each leaf against its issue, so the walker reads no diff when a merger runs (cb0da4c21)
- Change a leaf's merger findings and review gaps to return in one resume, and walked agents' reports to one line per item (cb0da4c21)
- Add `walk check --depth <n|all>`, holding nested plans past that depth out of the ready set, and a walk depth mode (cb0da4c21)
- Change the walk pool to default to 3 leaves, also set by `K = <n>` (cb0da4c21)
- Add a reshape of the tree around an issue nobody can settle, through a fresh consultant moving independent issues ahead of it (cb0da4c21)
- Change! the `agent-friction`, `debt-markers` and `discarded-solutions` rules into one `agent-records` rule; sync migrates existing rule files (aaec29bf0)
  - Migrate: replace `.claude/rules/agent-friction.md`, `debt-markers.md` and `discarded-solutions.md` with `.claude/rules/agent-records.md` holding the `@reference` block of `rules/agent-records.md`, keeping their project lines
- Add `formerly` to agent rules, so sync renames and merges a project's former rule files (aaec29bf0)
- Change the `project-map` rule to load only for files of the mapped environments (aaec29bf0)
- Change the instruction-writing rules and the word budgets to move out of `AGENTS.md` into the path-scoped `instructions` and `budgets` rules (aaec29bf0)
- Change the Precedence, Decision protocol, Analysis and Implementation sections to a condensed form (aaec29bf0)
- Change! the `scratchpad`, `debt-harvesting` and `backlog-handling` skills and their `scratcher`, `banker` and `backlogger` agents into one `curation` skill and its gated `curator` agent, which also harvests code clones and friction and reconciles the backlog with open issues (d041a6720)
  - Migrate: delete the `scratchpad`, `debt-harvesting` and `backlog-handling` skill directories and the `scratcher`, `banker` and `backlogger` agent files engrenage generated, then run `pnpm metalbrain agents skills add curation`
- Remove the debt backlog `.ai/debt.md` and the `budgets.debtEntry` config key: debt entries go to the backlog category owning the code (d041a6720)
- Change Codex profiles to allow any gated agent role (d041a6720)
- Remove! primitive-kit support: the `prefer-primitive-kit.md` agent rule leaves consumers' synced rules, `prefer-toolkit.md` no longer mentions primitive-kit, and the `noPrimitiveKitRoot` ESLint convention is gone (30bcc4de5)
  - Migrate: remove `noPrimitiveKitRoot` from the `performance` options of the ESLint config
- Change sections resolving list options to require a reporter in their context (f472e27c1)
- Change config warnings to report through the config's reporter instead of the console (f472e27c1)
- Add a warning about a missing engrenage config on each read without a config file (f472e27c1)
- Add default roles to each environment, refined by the project's traits (57760a4a2)
- Add a config `roles` list extending the default roles, a listed role replacing the default of its name (57760a4a2)
- Add `omitRoles` to drop a default role of an environment (57760a4a2)
- Change the config `init` creates to hold no role lists (57760a4a2)
- Add reports of JSDoc blocks that state a thrown error in prose without a `@throws` tag (e7318fb90)
- Add `engrenage gate --all`, checking the whole project without fixing anything (7204d14f9)
- Change! init to write `engrenage gate --all` as the `ci:check` script (7204d14f9)
  - Migrate: replace a hand-written `ci:check` script with `engrenage gate --all`, since init never overwrites an existing script
- Add a `check` to the gate steps extensions give, run by `gate --all` (7204d14f9)
- Change! the name of `github.protocol` to `github.contract` (b0be1877e)
  - Migrate: rename `github.protocol` to `github.contract` in the engrenage config
- Change the names of `issueProtocolSchema` to `contractNamesSchema` and of the `IssueProtocol` type to `ContractNames` (b0be1877e)
- Add a denial of agents' `gh issue create` in favor of planning drafts, which set the issue type and fields (74fac844d)
- Add the `github.planning` option, on by default when `repository` in package.json names a GitHub repository (690017ef9)
- Add `when: { config }` extension activation by a config key resolving to `true` (690017ef9)
- Remove the GitHub snapshot, the planning sheet and the `planning`, `walking`, `issue-implementation` and `merging` skills from projects without GitHub planning (690017ef9)
- Change `.gitignore` and `.prettierignore` blocks to fill through `engrenage sync blocks`, which replaces the `gitignore` and `prettierignore` targets (9a1d5d903)
- Remove `syncGitignoreFile` and `syncPrettierignoreFile` exports (9a1d5d903)
- Remove `./config/constants`, `./jscpd/constants`, `./lefthook/constants` and `./shopify/constants`, with no replacement: their values stay internal (85a1e3757)
- Change! the ready-made Prettier config's location to `@auaust/engrenage/prettier/config`; `@auaust/engrenage/prettier` no longer has a default export (739144363)
  - Migrate: set a `package.json` `prettier` key naming `@auaust/engrenage/prettier` to `@auaust/engrenage/prettier/config`
- Change sync to point a `package.json` `prettier` key set to `@auaust/engrenage/prettier` to the new subpath (739144363)
- Add `surface` to roles: `barrel` reaches their modules through the domain index, `modules` lets other domains import them directly; unset, a directory role without `file` or `index` defaults to `modules` in projects without the `published` trait, whose index files no longer list it (60f5951bd)
- Add `.at(root)` to every `define…Config` definer, loading the config of the project holding `root`, a directory or a file URL (5be8cb008)
- Change! generated ESLint, tsdown, Vite and Vitest configs to root at their own file (5be8cb008)
  - Migrate: in existing config files, rewrite `defineEslintConfig(…)` to `defineEslintConfig.at(import.meta.url)(…)`
- Change `engrenage structure --check` to fail on namespace and domain declarations the walk never reaches (7417d7302)
- Add `owns.directives` and `owns.markers`, letting extensions declare block directives and line markers, filled by the new `blocks` sync target, which replaces `barrel-blocks` (a02752613)
- Add a `sync` failure on an unknown `@` marker in a file a directive scans, naming the file and line (a02752613)
- Add a `fill` sync stage between `write` and `check` (a02752613)
- Change tests of dist to be forbidden from importing environments that consume source (51e6645f5)
- Change the required tsdown to `^0.23.5`: older releases lose eager declaration loading (89c986609)
- Change Vitest `isolate` to default to `true` (d75cbcfd6)
- Change Vitest `guardOutDir` to `plugins`, switching each built-in plugin by name (d75cbcfd6)
- Add Vitest `setupFiles` to the discovered setup files (d75cbcfd6)
- Change libraries to keep collecting Vitest's default test extensions (d75cbcfd6)

### Patch Changes

- Remove the tsconfig files of environments without files on sync (d077473c8)
- Change tsconfigs to include `env.d.ts` only when it exists (d077473c8)
- Add an `@agent-limits` filler rendering each agent's efforts and freshness from skill frontmatter (d55941fb9)
- Change the `git` rule to commit settled work by default, leaving it uncommitted only while a question on it is pending (e146002df)
- Change the `git` commit rules, the Shell section and the Verification section to tables (e146002df)
- Change JSDoc requirements to be left to the `documented` lint rule, and remove the code-comment word budget (e146002df)
- Change the instructions to ask for the project maps when designing as well as editing (e146002df)
- Change the `instructions` rule to load for backlog entries and Codex files too (e146002df)
- Add! the Environment and Shell agent sections, with the commands agents run and the shell traits they hit (4e53a630f)
  - Migrate: add the two sections to an existing `AGENTS.md` with `@reference` markers for `agents/sections/environment.md` and `agents/sections/shell.md`
- Change agent instructions to write engrenage commands as `pnpm engrenage <command>` (4e53a630f)
- Change the `analysis` skill and the analyser agent to run only when the user asks for them (b366aec83)
- Change the walker to move a leaf it sets aside to its own `worker/issue-<n>` or `debugger/issue-<n>` branch, so the walk goes on from a clean tree (58876fe6a)
- Change the walker to dispatch consultant-ready issues as they appear and count each inner planner resume against the planning pool (58876fe6a)
- Change inner, consultant and reshape planners to publish without reporting each diff first (58876fe6a)
- Change the `changesets` rule to load in every session, so its rules apply before an agent creates a changeset (6c4dc44bc)
- Change a worker or debugger dispatched without a walker to commit its settled work, signalled by a `Walk:` brief line (6c4dc44bc)
- Change a walker's resumes of a leaf's agent to a cap of two per gate failure, gap or finding in every mode (6c4dc44bc)
- Change the `analysis` skill's trigger to analysing, assessing, rethinking or reviewing a concern, design or part of the project (6c4dc44bc)
- Change the Writing section to point to the `instructions` rule before any agent instructions are written (5a76b4e3e)
- Change the `instructions` rule to bring instructions written before it was read up to its rules (5a76b4e3e)
- Change the initialized `.ai/scratchpad.md` to hold one neutral placeholder line instead of a random joke (f4e3c7e2b)
- Change each skill's role to be defined by what its agent does, without contrast with other roles (5046e1082)
- Change the `instructions` rule to require positive role definitions (5046e1082)
- Change sync to delete the generated skill directories, agent files and Codex profiles of skills engrenage no longer ships, and to merge those of renamed skills into the skill replacing them, creating its agent; skills and agents without an engrenage reference stay untouched (9e34844be)
- Change flushing staged changes to delete the directories its removals leave empty (9e34844be)
- Change curators, analysers and planners to write agent records, and an agent whose brief forbids a record's file to report the record instead (5a7a361ae)
- Change commit messages and reports to leave out the staging of agent logs without silencing their recurring subjects (5a7a361ae)
- Change the writer description to match the subagent fallback for instruction changes (5a7a361ae)
- Change the worker, debugger and merger skills to be triggered by a skill, not only the user (5a7a361ae)
- Change agents to check the repository location on any later request naming another repository, and a subagent to stop and report a mismatch (5a7a361ae)
- Change the delivery check to name the worktree gate command (5a7a361ae)
- Change the `@reference` block, AGENTS.md placement and "Enforced by tooling" rules to move to the `instructions` rule, and put deleting enforced prose under instruction consent (5a7a361ae)
- Change the agent records rule to state the `@debt` marker position (5a7a361ae)
- Change agents to record a violation noticed elsewhere as a debt marker at its site, or a backlog entry when it has none (5a7a361ae)
- Change the decision protocol to point to the project structure for structural contracts (5a7a361ae)
- Change debuggers and analysers running as subagents to publish drafts and report their diffs in the final report (5a7a361ae)
- Change debuggers to write an uncontained fix into a `problem` issue (5a7a361ae)
- Change subagent report and stop record rules to be shared across skills (6f971d398)
- Change a recurring agent-record subject to be defined as three or more lines (6f971d398)
- Add a `sites` bullet to backlog entries (6f971d398)
- Change the worktree checkout step to move to the Environment section (6f971d398)
- Change the Implementation and Project structure sections to context-to-action tables, and Precedence to an ordered list with a table for task references and tool configuration (da80c37c3)
- Change skills and `@reference` blocks to take their place in the precedence order (da80c37c3)
- Change code that needs documentation to be understood to count as code to simplify (da80c37c3)
- Change writing instructions into a process: inventory of overlapping rules, enforcement over prose, form by content shape, validation against the previous version (da80c37c3)
- Change instruction rules to be worded as trigger and behavior instead of one sentence each (da80c37c3)
- Change the table-or-list boundary to apply to everything agents write, moving it from the `instructions` rule to the Writing section (959d603f7)
- Change each consultant run to be bounded by the walker's free slots, counting issues left set aside, and to return at the first ready issue when no leaf is in flight (53d75e034)
- Change a worker's blocker to reach a running consultant at once where the client allows it (53d75e034)
- Change resumes to a cap of two for repeated blockers, merger-reported conflicts and the boundary-review debugger, holding its work on a branch (53d75e034)
- Add a progress request after 3 consecutive wait timeouts with no agent event (53d75e034)
- Change a held branch name that already exists to take a suffix (53d75e034)
- Change workers to add the changeset of a user-facing change (c5eff4392)
- Change integration mergers to close missing changesets, docs lines and decided mechanical actions (c5eff4392)
- Change workers to stop on mis-scoped issues with split leads, and consultants to split them (c5eff4392)
- Change a leaf's worktree to be kept when its closing commit fails (c5eff4392)
- Remove walker status messages and per-commit lines in autonomous mode (c5eff4392)
- Change the boundary-review debugger to be skipped when the review finds nothing (c5eff4392)
- Change the backlog index instructions to sync from their template (40031e047)
- Add a `sync --check` failure on a backlog sites bullet holding anything but file:line items (f190481ca)
- Add an explanation of a command that fails to load a stale generated barrel: it names the barrel, the line to fix by hand and the `engrenage sync` to run after (a3c1cde60)
- Change a command to exit 2 when it cannot load and whether it is an agent hook cannot be told (a3c1cde60)
- Change generated ignore and attributes blocks to expand brace globs into one line per alternative (9c420e7fc)
- Change ignore blocks and stale rule removal to cover nested generated agent rule paths (9c420e7fc)
- Change Codex agent profiles to embed formatted skill bodies, so formatting a skill fragment keeps `sync --check` passing (74e4f0ecd)
- Change command results to print through the run's reporter, so `--verbose` shows the config's progress messages (276d8102f)
- Change `engrenage agents check` to show every finding without `--verbose` (276d8102f)
- Change block markers to accept lines ending in CRLF (572d16b3a)
- Change directive blocks to fill in files inside dot directories (572d16b3a)
- Add a failure when a `roles` contribution is named after another role than its preset creates (572d16b3a)
- Change draft checks and publishing to fail on a missing specializing field, Complexity or label (912555f17)
- Change drafting commands to point to a backlog entry when no GitHub repository applies (595d9e674)
- Change environments whose directories hold only files Git ignores to deactivate (ac041a973)
- Change the tooling environment to deactivate when Git ignores each root file it matches (ac041a973)
- Change the ESLint autofix to keep a catch's only return and return await inside try (e399602d8)
- Change unused catch bindings to be reported once, through unicorn/prefer-optional-catch-binding (fc3bc04e1)
- Add `warnings` to `GateResult`, reported whether or not the step passes (28cccea9c)
- Change `sync --check` to report sync warnings when the files are in sync (28cccea9c)
- Change the `gh issue` hook to resolve body files from literal `cd`s earlier in the command (d80c9a8cb)
- Change the `gh issue` hook to name the body forms it reads when it denies a write (d80c9a8cb)
- Change whole-project ESLint to ignore Git's excludes files (cee60c9a7)
- Change `.ai/handoffs/` to be protected as local files by default (41e99325c)
- Add an `@attributes` block to `.gitattributes`, filled from file resources, and an init step creating it (4c1739c30)
- Add the `appendOnly` and `diffed` file resource flags (4c1739c30)
- Change the lockfile and generated agent rules to be marked as generated (4c1739c30)
- Add `github.labels` to declare the current repository's labels (5740cf71b)
- Add `engrenage github labels sync`, with `--check`, and `engrenage github labels prune` (5740cf71b)
- Change `github fetch` to fail naming what to set when no repository is registered (7c49fce09)
- Change drafts, claims and publishing to work in another repository without a current repository (7c49fce09)
- Remove the `lint:check` script suggestion from init, a duplicate of `lint` (736511128)
- Add a `sync --check` failure on instruction table cells over 25 words (cd65eddab)
- Add the `instruction-writing` skill and its `writer` agent, which turn a consented behavior change into agent instructions and read them as each target agent would (05c640f2e)
- Change every consented change to agent instructions to be delegated to the `writer` agent (05c640f2e)
- Change the instruction-writing process to move from the `instructions` rule into the skill (05c640f2e)
- Change clone detection to exclude generated barrels (d3c4aa767)
- Change generated `commit-msg` commands to quote the message path (6c79c7905)
- Change sync to drop stale anchors from the gate commands, copying their nodes into the aliases elsewhere (6c79c7905)
- Fix headings inside code fences splitting backlog entries and issue sections (bbab874cc)
- Fix `@reference` markers inside code counting as rule references (bbab874cc)
- Add `children` to `.namespace.json` (d4d27560c)
- Change TypeScript configs to load with Node's type stripping instead of `jiti` (6dfbd124d)
- Change a config failing to import to name the file and the type-stripping constraint (6dfbd124d)
- Change `planning issue create` to accept issue references and `new-`-prefixed slugs (2d63b111b)
- Change the synced `files` field to list only existing data and source directories (79b02de90)
- Change `@reference` blocks of agent instruction files to fill through `engrenage sync blocks` (ed6711321)
- Change the error for each removed top-level config key to name its replacement (ad5d0d382)
- Add a sync warning when a package declaring `publishConfig` or `exports` resolves without the `published` trait (ad5d0d382)
- Add a `reporter` option to `loadConfig` and `loadValidatedConfig` (03a6c3481)
- Add the `Reporter`, `ReportData` and `ReportingContext` types to the exports for extensions (03a6c3481)
- Add a `--verbose` option to commands (03a6c3481)
- Fix heredoc bodies read by agent hooks: keep a quoted delimiter's body raw, unescape only `\$`, `` \` ``, `\\` and line continuations otherwise, and strip leading tabs after `<<-` (7b959d361)
- Fix shell syntax error columns counting bytes instead of characters (7b959d361)
- Change the git and issue hooks to parse shell commands with one Bash parser (2e25194f8)
- Add a denial of hook commands that are not valid shell (2e25194f8)
- Change the message to a blocked agent to tell it to stop again without changing any file (6f1e0e629)
- Change a sync naming targets to run every fill target (dcc67c373)
- Change sync, init, gate and tool command messages to report through the config's reporter instead of the console (70e36f135)
- Change `sync` to show the agent findings it reports only with `--verbose`, unless they are conflicting, disabled or unsupported (70e36f135)
- Change tool commands to show their progress lines, such as `Linting...`, only with `--verbose` (70e36f135)
- Change tool commands to show their `All good!` line only with `--verbose`, on stderr, so their stdout holds only the tool's output (70e36f135)
- Change the gate's `sync --check` output to return sync target warnings instead of printing them (70e36f135)
- Change Vitest type tests to exclude fixtures and ignored files (b4bd210ec)
- Change `vitest --typecheck` to type-check assertions in every test file (e32a3bf03)
- Change `walk check` and the dispatch guard to ignore pushed closing commits (10ae98a61)
- Change the walking skill's agent efforts and freshness to generate from skill frontmatter (3bb6a0374)

## 0.14.1

### Patch Changes

- Change every agent commit to include the pending agent friction and discarded-solutions log lines (8a80486d1)
- Change synced VS Code settings to run one ESLint fix pass per save (`eslint.codeActionsOnSave.mode: "problems"`) (c1bc7afff)
- Change ESLint to load `eslint.config.ts` natively in every engrenage invocation and the editor, and the lint hook to load it once per call (390355587)
- Change Prettier layout conventions to share one statement traversal per file, speeding up formatting (4ddb5e448)

## 0.14.0

### Minor Changes

- Change `build.outDir`, `src.bundled` and the src tsconfig `types` to default from the selected build tool (Vite: `dist`, bundled, `vite/client`; tsdown: `dist`) (deb41c03f)
- Change an unset `build.tool` to select the build tool the preset prefers, tsdown for the `library` preset (deb41c03f)
- Add a commit gate check rejecting a commit subject longer than 72 characters, GitHub's cut-off, for every committer: `lefthook.yml` gains a `commit-msg` command running `engrenage gate --message {1} --everyone`, which `engrenage sync` adds to existing files (71bb2b3b4)
- Change sync to write and reference a shared tsconfig whenever an environment sharing it is active, so a project without `scripts` gets `tsconfig.scripts.json` for its tooling files without `tooling.tsconfig.inherits: false` (acff0fa34)
- Change the tooling environment to activate only when a tooling directory exists or a root file matches `tooling.files` (acff0fa34)
- Change Vite to serve and build from the src directory, keeping the output and env directories at the project root (b5e81cf35)
- Change Vite builds to target the `src.baseline` browsers, as tsdown builds do (b5e81cf35)

### Patch Changes

- Add the `app` preset, preferring Vite as build tool and defaulting `src.host` to `"browser"` (f4a4d4ba9)
- Add the `src.host` option, whose `"browser"` value adds the DOM libs to the src tsconfig (f4a4d4ba9)
- Add `build.minify`, applying the same tsdown and Vite minification locally and in CI (a3768568f)
- Change minified builds of `published` projects to keep function and class names by default (a3768568f)
- Change `auaust/documented` to accept a block documented only by a public `text` doc tag with a body, such as `@throws {AssertionError} when …`; body-less, `inline`, `code` and internal tags still leave it undocumented (d6087451d)
- Add an `operations` role preset to `@auaust/engrenage/roles` (bd2a871c0)
- Change the config `engrenage init` writes to use the `operations` preset (bd2a871c0)
- Add `role()` to `@auaust/engrenage/roles`, declaring a project's own role without a preset (cef9c126e)
- Add publishing Segment issues under tasks and problems (fe3274d24)
- Add the rule rejecting a Segment directly under a Segment (fe3274d24)
- Add the `static` environment for files served as-is, `public` by default and disabled in `published` projects (23e72a5d4)
- Change Vite's `publicDir` to the `static` environment's directory (23e72a5d4)
- Add the `linted` file resource flag, ignoring unlinted resources in ESLint (23e72a5d4)

## 0.13.1

### Patch Changes

- Change `auaust/documented` to accept an overloaded export when any of its signatures is documented, and to report an undocumented one once (4bf7c2741)
- Fix `engrenage sync` appending new associations to `.vscode/settings.json` `json.schemas`: it points each metadata file matcher at its current schema alone, replacing stale schema paths (ef7f4c0a0)

## 0.13.0

### Minor Changes

- Add a Claude Code check denying a message resuming a stopped consultant or integration merger whose context grew past twice its start; skills set the limit with `agent.freshness` (f1a77d38e)
- Change the consultant to end each answer with a carry-over its replacement starts from (f1a77d38e)

### Patch Changes

- Change lazy loaders to accept returning the imported module itself, resolved to its default or only export (9bf030ca9)
- Change the planning sheet rule to load only with issue drafts, so agents that never read a draft no longer load it (e4db03377)
- Change JSDoc wrapping to keep Markdown links whole and avoid a last line shorter than a third of the width (78c6efcb7)

## 0.12.0

### Minor Changes

- Add an async `PostToolUse` hook returning the `info` lint messages of each edited file to Claude (3a3ca2a4e)
- Change each declared doc tag to print in its canonical form, `@name {Type} subject - body`, and JSDoc tags to follow the order of their declarations, undeclared tags last (67eac89c1)
- Change JSDoc layout to move from ESLint to Prettier, which now also wraps descriptions to the print width: `stylistic.jsdocLayout` is gone from the `defineEslintConfig` options, so options naming it now fail validation (103c2aeeb)
- Change the dependencies to replace `eslint-plugin-jsdoc` with `comment-parser` (103c2aeeb)
- Remove the toolkit-only ESLint conventions (`globals` category, `comparisons.noIsNull`, `comparisons.noIsUndefined`, `performance.noToolkitRoot`): `defineEslintConfig` options naming them now fail validation (c24a50d13)

### Patch Changes

- Add the `apis` role preset to `./eslint/roles`, for the interfaces a domain hands out, with a rule requiring one interface with methods per module (3446d02bc)
- Add `./docs`, exporting a preset per standard TSDoc and TypeScript tag and `createTagPreset`, as experimental (f3e4ab149)
- Add the `docs.tags` option and the `docs.tags` slot for extensions to contribute ordered tag declarations (f3e4ab149)
- Add the `docs.docTags` ESLint convention, reporting undeclared, malformed, repeated and mutually exclusive tags, `@param` and `@typeParam` names absent from the signature, and blocks on overload implementations (f3e4ab149)
- Change `stylistic.nameReplacements` to accept the `doc`, `docs`, `param` and `params` abbreviations (f3e4ab149)
- Add documentation of contracts and entry exports to the published declarations (d8973a260)
- Add the `docs.documented` lint convention, reporting at `info` the members of `ports` and `apis` interfaces and the package entry exports without a JSDoc description (e9dcb0e8f)
- Add the `eslint.conventions` slot for extensions to contribute ESLint conventions in their own category (54a47f3b9)
- Add `defineConvention`, `delegateRule`, `defineReplacement`, `defineGlobalReplacement` and `defineImportReplacement` to the `./eslint` exports, as experimental (54a47f3b9)
- Change built declarations to trim tags declared with `output: "internal"`, such as `@privateRemarks`, keeping declaration maps valid (5ebad057f)
- Change the JavaScript output of libraries shipping declarations to drop JSDoc (f67fcf949)
- Add the experimental `declarations` config key, reading a source file's exported declarations with their parsed doc tags per signature (4d69568a0)

## 0.11.2

### Patch Changes

- Add the rules enforcing multiline JSDoc, a blank line before tags, and description tags before other tags (28de7f3fb)

## 0.11.1

### Patch Changes

- Add run records of Claude sessions and subagents (turns, tools, tokens, context, stops) under the gitignored `.ai/stats` on each stop, and `engrenage agents stats`, reporting a session's runs by role and agent in weighted units (d0fcbca51)
- Change Claude agents to declare a `tools` allowlist, so they no longer inherit the client's whole tool surface (a50441c84)
- Fix built-in extensions' contributions, such as `.prettierignore` groups, coming out in another order from source than from the built package: extensions register in the order of their names (aeb204ebe)
- Change concurrent walks to integrate leaves through one resumed, light merger per segment and run a full review merger at each segment's close, as sequential walks do (87862a220)

## 0.11.0

### Minor Changes

- Add reports of inverted comparisons such as `!(a !== b)` through `sonarjs/no-inverted-boolean-check`, autofixing negated equalities to the opposite operator; negated relations stay unfixed since inverting them changes results with `NaN` (141bf5852)
- Change! the names of the `issue-planning` and `issue-walking` skills to `planning` and `walking`; `sync agents` moves the former skill directories and rewrites references to their former fragments, from a skill's new `formerly` frontmatter list (24ab536d0)
  - Migrate: rename `.claude/skills/issue-planning` and `issue-walking` to `planning` and `walking`, and rewrite each `@reference` marker naming `skills/issue-planning.md` or `skills/issue-walking.md` to `skills/planning.md` or `skills/walking.md`
- Change `planning walk check` to print the tree parent first and report the ready set, every issue actionable in turn (all of a segment's open leaves, the first open item of a sequence), before the next issue (58bd25ba7)

### Patch Changes

- Add `.claude/worktrees` to the default ignores, so agent worktrees inside a checkout stay out of git, lint, format and test runs (c637c49eb)
- Add claiming a registered repository's issue as `<repo>.<n>` with `planning issue claim`, without the `drafting` lock, writing every reference in its draft as `#{<repo>.<n>}` (731f74578)
- Change `planning issue check` to fail on a bare `#<n>` in a draft of another repository (731f74578)
- Add a report of the issues of other repositories that a publish set re-parents without claiming them (731f74578)
- Add walks of up to four independent leaves at once, each worker or debugger in its own worktree, integrating finished leaves one at a time; "pool <n>", "no pool" or "sequential" in the walk request sets the pool size (c1ff71ee8)
- Add a report of a stale `Open questions` Blockers value once at dispatch, and descriptions of registered-repository refs in `planning issue claim` (eaf38f044)
- Change the worker, debugger, analyser, backlogger, banker and scratcher agents to be dispatched only when a skill or the user asks for them, the session doing requested work otherwise (064dee869)
- Change the draft check and publish to apply the published check's Blockers rule (1e09ca908)
- Fix `planning issue publish` reporting a `body` conflict when a claimed draft or its merge base differs from GitHub only by formatting; `planning issue claim` writes both files already formatted (1fbe866d0)
- Add `engrenage jscpd:new <ref>` to list by name the clones added since a git ref (e27f94689)
- Change the gate to report only the new clones of the gate's files (e27f94689)
- Add an explanation of how to quote a manifest reference that YAML reads as a comment (18b72c537)
- Add `engrenage planning issue release` to clear a stale `Drafting` claim (8eeff8a4a)
- Fix a failed `planning issue publish` creating an issue twice: it records a created issue on disk before its Blockers write (d011e0003)
- Fix `planning issue publish` failing half-way when a draft's `subIssues` takes an issue from a parent outside the set (2d81de9df)
- Change `planning issue publish` to fail before any write when that parent is a Plan, naming the `planning issue claim` command (2d81de9df)
- Change `planning issue publish` output to end with one `<stem>: published as <reference>` line per draft, after all body diffs (d8cdf682e)
- Add the `merging` skill and its `merger` agent: walks review each concurrent leaf before integration, rebasing it when siblings landed first, and each closed segment of a sequential walk (af6aa73f0)

## 0.10.0

### Minor Changes

- Add filling directives inside agent fragments from the `agents.fillers` slot before `@reference` blocks are synced, and generating whole rule files from the `agents.rules` slot; the project map now comes from these slots (3680d8959)
- Change block directive names to allow hyphens (3680d8959)
- Add the `barrel-blocks` sync target, which fills each `// @barrel <role>` block in the `index.ts` and `entry.ts` files of every environment, keeping the hand-written lines around it, and which `sync --check` checks (1238a32eb)
- Add the listing of a role's modules in a `// @barrel <role>` block per its export contract: those of the barrel's own domain or, for a `collected` role, its public modules across the environment, where default exports sharing a file name take the camelCase of their domain path (1238a32eb)
- Add `// @barrel domains`, re-exporting in an environment's root entry what the generated root entry would (1238a32eb)
- Change sync to fail on an unknown `// @barrel` role (1238a32eb)
- Remove! the filling of `// @barrel <glob> <mode>` blocks (1238a32eb)
  - Migrate: replace each `// @barrel <glob> <mode>` marker with `// @barrel <role>`, naming the role
- Remove `syncBarrels` and the `BarrelMode` type from `@auaust/engrenage/typescript` (1238a32eb)
- Change `syncBlocks` fillers and `FileSync.update` to accept returning a promise; `syncBlocks` now returns one (1238a32eb)
- Change workers to run at `low` effort by default and `medium` for `involved` or `complex` leaves; debuggers keep `medium`, `low` for `trivial` and `high` for `complex` (4ec1db1a0)
- Change skill agents to declare their effort per `complexity` in `agent.efforts`; Codex gets one `<agent>_<effort>` profile per effort it names besides the default, replacing the fixed `_low` and `_high` profiles of gated agents (4ec1db1a0)
- Change issue relations, Roadmap lines and header chains to carry their repository: `planning issue claim` keeps the gist and sections of a Roadmap line naming `<owner>/<repo>#<n>`, header chains follow parents into other repositories, and `planning walk check` fetches each sub-issue and blocker from its own repository and names another repository's issue as `<owner>/<repo>#<n>` (9f97dd4d5)
- Change! a role's `file` callback and `fileDescription` to `file: { resolve, description }` (95787de8e)
  - Migrate: move the callback into `resolve` and its `fileDescription` into `description`
- Add the collects domain field: an entry re-exporting a role from every domain (02cd314d9)
- Change the global maps extensions augment to live in the type-only `Engrenage` namespace: `EngrenageConfigInput`, `EngrenageSections`, `EngrenageSlots`, `EngrenageFormatters`, `EngrenagePresets`, `EngrenageEnvironments`, `EngrenageBuildTools` and `EngrenageAgentRuntimes` become `Engrenage.ConfigInput`, `Engrenage.Sections`, `Engrenage.Slots`, `Engrenage.Formatters`, `Engrenage.Presets`, `Engrenage.Environments`, `Engrenage.BuildTools` and `Engrenage.AgentRuntimes` (1261a8931)
- Change the name of the exported `EngrenageSlots` type to `ConfigSlots` (1261a8931)
- Change the shared ESLint preset's `@typescript-eslint/no-namespace` to allow declaration-only namespaces (1261a8931)
- Add the `@auaust/engrenage/extensions` entry for extension authors: `defineExtension`, the option declarers, and the extension, section, file, sync, gate and init contracts, each marked stable or experimental; experimental contracts may break in a minor release before 1.0 (f2a835571)
- Change `loadConfig`, `loadValidatedConfig` and `LoadedConfig` to live in `@auaust/engrenage/extensions` instead of `@auaust/engrenage/config` (f2a835571)
- Change `extensions` to accept nested lists, flattened in listed order (f2a835571)
- Add `root` to extensions: `engrenage sync agents` reads the agent fragments an active extension's package exports under `./agents/<kind>/*.md` (f2a835571)
- Add `compatibility.engrenage` to extensions: a semver range the running engrenage must satisfy (f2a835571)
- Add the resolved structure types to `@auaust/engrenage/extensions`, marked experimental: `ResolvedStructure`, `EnvironmentStructure`, `ResolvedRoleContract` and the types they reference, so an extension reads `await config.resolve("structure")` instead of re-deriving domains and roles (9a1db32e1)
- Change the resolved structure to be deep-frozen: its nodes, role files, file names and roles are read-only at runtime (9a1db32e1)
- Add the `barrels` sync target, which writes from the project structure, with a generated header: the `entry.ts` of each public domain without `index.ts`, re-exporting its `collected` public roles; one `index.ts` per directory of each `index: true` role; and the environment's root entry unless it exists without that header, re-exporting each public domain's entry, as a namespace named after its package subpath by default, and each global `index: true` role's barrel declaring `reexport` (cc5054720)
- Add the deletion of the barrels the `barrels` sync target generated once their domain or role disappears, and their check by `sync --check` (cc5054720)
- Add the domain options `reexport` (`namespace`, `flat` or both as a list: how the root entry re-exports the domain) and `public` (whether the domain is a package entry before its `entry.ts` exists; `false` fails beside an existing `entry.ts`), on `domains` entries and `.domain.json` (cc5054720)
- Add the role contract entry `reexport`, taken only by a global role with `index: true`: how the root entry re-exports the role's barrel; unset, it does not (cc5054720)
- Add the `barrels.exports` slot, through which an extension adds or renames the exports of each generated barrel (aliases, derived names); its `BarrelExport`, `BarrelExportsEntry` and `BarrelExportsResolver` contracts and `ReexportMode` are exported from `@auaust/engrenage/extensions`, marked experimental (cc5054720)
- Add `engrenage github fetch`, writing `.engrenage/github.json`: labels of every registered repository and issue types, fields and pinned fields of their organizations, with GitHub's ids; it fails first on a token missing the `repo` or `read:org` scope (8c8976922)
- Change global roles to allow importing other domains' public roles with import type (53141722f)
- Add a report of a concise arrow on a line wider than `format.lineWidth` under `auaust/no-complex-concise-arrows`, fixed into a block body so Prettier can break the line; on nested arrows, only the outermost of the line (06593fee9)
- Add the namespace option `children: "domains"`, which classifies every child directory of the namespace as a domain without an `index.ts` or a `domains` entry; project maps mark such namespaces `[domains]` (15d13636d)
- Add references to and creation of issues in registered repositories from planning drafts: `#{<repo>.<n>}` and `#{<repo>.new-<slug>}` resolve through the registry, `planning issue create --repo <repo>` drafts an issue there, `check` checks issues of registered repositories, and `publish` renders every reference relative to the issue's repository (5cf1434f9)
- Change `planning issue claim` to refuse issues of other repositories (5cf1434f9)
- Add `engrenage planning issue create <type>`, writing `.ai/issues/new-<slug>.draft.md` with the type's manifest (title, type, labels, pinned fields with their options as comments, `subIssues`, `blockedBy`) and its contract's body skeleton; `--parent` lists it in the parent draft's `subIssues` (01c844377)
- Add `engrenage planning issue check <refs>`: a draft is checked locally for its manifest against the GitHub snapshot, its body against its type's contract, generated sections, references outside the checked drafts and cycles; an issue number is checked on GitHub as before (01c844377)
- Remove `engrenage issues`: `engrenage issues check <n>` is now `engrenage planning issue check <n>` (01c844377)
- Change issue bodies to be checked only against their declared type's contract, never a type guessed from their sections: the `gh` hook no longer checks the body of `gh issue create` (01c844377)
- Change issue header chains to render at `engrenage planning issue publish` from the tree: a draft's header holds only `<sections>: <gist>`, and `claim` strips the chain (afc4a1589)
- Change `engrenage planning issue check` to fail on a draft header starting with a reference, and on a listed child draft without a header line or with the placeholder left as written (afc4a1589)
- Change `engrenage planning issue publish` to fail on an issue whose header line does not match its ancestors, and on a set that changes the ancestors of issues outside it (afc4a1589)
- Add the `<sections>: <gist>` header placeholder to `engrenage planning issue create --parent` drafts of types with a header (afc4a1589)
- Add `engrenage planning issue claim <refs>`: writes `.ai/issues/<n>.md` with the manifest and body as fetched and `<n>.draft.md` with the issue's manifest and body, a Plan's **Roadmap** turned into `subIssues`, then adds `Drafting` to its Blockers (ea0055ea5)
- Add `engrenage planning issue publish <refs>`: validates the set, merges each claimed issue three-way, per manifest key and for the body, with its GitHub changes since the claim, creates new issues, sets title, body, type, labels, fields, state, sub-issues and blocked-by, renders Plan roadmaps, clears `Drafting`, prints each issue's diff and deletes its files; an interrupted publish resumes from the created issues' drafts (ea0055ea5)
- Add `github.protocol`, mapping each meaning of the issue protocol (types, fields, options, close reasons) to its GitHub name; issue checks and the walk check read names through it (d3fb9e00d)
- Add `.claude/rules/planning-sheet.md`, generated by `engrenage sync agents` from `.engrenage/github.json`: registered repositories, their labels, and every type, field and option with its meaning and description; it fails on a mapped name the snapshot lacks, and without a snapshot it warns and describes each meaning's intent (d3fb9e00d)
- Change shared skills to name protocol meanings instead of GitHub names (d3fb9e00d)
- Change the planning, debugging and analysis skills to draft issues through `planning issue create`, `claim`, `check` and `publish`, with no GitHub API mechanics, the planner in consultant mode claiming and publishing each update at once (bd92762a3)
- Change `planning issue check` to fail on an empty draft section (bd92762a3)
- Change the `gh` hook to check a `.draft.md` body file like any other body file, no longer reading bodies piped from drafts (bd92762a3)
- Change! the name of the `openQuestions` blocker meaning to `questions`; its default GitHub name stays `Open questions` (f12d1e2f0)
  - Migrate: move a GitHub option set under `openQuestions` in the issue protocol options to `questions`
- Change `--repo` and `gh` issue writes to accept a repository short name: the current package and its installed same-scope dependencies register under their unscoped names, and `github.repositories` adds, replaces or drops entries (599ad2553)
- Change `subpath: true` to also expose the barrel of a public `index: true` role, as `./<role directory>` from the environment root or `<domain subpath>/<role directory>` from a public domain (27215bed5)
- Add the companions role option: files each module of a role requires, declared as `{ resolve, description }`, reported by lint and described in the project map (bc5c7b986)
- Change a role's `exports` to accept `{ values, types }` to check value and type exports apart; a string still sets both (f80c1837f)
- Change the `utils` preset to accept named type exports beside its value, and the `types` preset to export no value (f80c1837f)
- Change a type-only role to fail at config resolution when it exports values (f80c1837f)
- Add each role's export axes to project maps (f80c1837f)
- Add companions and barrel options to the project map (615c4dfa8)
- Change a file role's `subpath: true` to expose each of its files at a public domain's root as `<domain subpath>/<file name>`, without a `src.exports` line; it needs a public role with static `file` names or globs (c83eda517)
- Change the `constants` preset to set `subpath: true`, newly exposing `./baseline/constants`, `./format/constants`, `./package/constants` and `./roles/constants` (c83eda517)
- Change a domain's import surface to list its public file roles' modules (c83eda517)
- Change the environment root's entry to be exposed as the package root without a src.exports line (d08a4d1d4)
- Add index "root", generating a role's barrels at the environment root only (303aeede9)
- Add subpath "root", exposing a role at the environment root only, and expose root file roles with subpath (a3eb66e44)
- Fix the `claude` and `codex` agent runtimes and the `shopify-theme` preset typed as unknown against the published declarations (963210054)
- Add each built-in extension, sub-domain extensions included, as its own export of `@auaust/engrenage/builtins` (963210054)
- Add the `collected` role option, letting other domains import a role's modules inside sub-domains without going through their parent domains' surfaces; the `extension` role sets it (963210054)
- Change the `extension-imports` rule to reject an extension importing its sub-domains' extensions (963210054)
- Add the `generate` sync stage, run before `write` and `check`: targets after it read the structure, aliases and source exports afresh, so one `sync` settles the files derived from generated sources (359757459)
- Change the structure to resolve from the staged files, so it sees files written or removed earlier in the same run (359757459)
- Add `forget` to loaded configs, dropping their resolved keys (359757459)
- Change! test files to match `.test` alone by default (821cf2a87)
  - Migrate: in a project using `.spec` files, set `tests.suffix` (`.spec` or `.{spec,test}`)

### Patch Changes

- Change the analysis skill and analyser agent to record each finding as the issue type it calls for: `problem` for a defect, `task` for accepted work, `idea` for work not accepted yet, `resource` for reports, specifications and references (e63f1611d)
- Fix generated barrels' export order to match the export order lint (b1af76fb4)
- Fix barrel globs matching file names case-insensitively on case-insensitive filesystems (963210054)
- Add the `brain` commit type for agentic programming: instructions, settings and agents' records no longer go under `imp`, `docs` or `config` (ac5085b16)
- Fix collecting entries failing the import-surfaces lint, and collected roles enabled in another namespace (51d56042f)
- Change agent skills to title issues without prefix, in sentence case without trailing punctuation, and label them with the repository's labels whose description fits the issue (74499d7b7)
- Change config loading to no longer load the GitHub issue and Git engines (287e16cc6)
- Add formatting of every commit's staged files: `engrenage gate --everyone` runs the gate steps contributed for everyone, Prettier among them, restages their fixes and refuses partially staged files; Lefthook always installs the human command (b78f05fc8)
- Change Vitest to no longer collect tests from paths Git ignores, including those ignored only through `.git/info/exclude` or the global excludes file, such as agent worktrees (964c3d95f)
- Change `engrenage planning issue claim`, `check` and `publish` to accept refs space-separated as well as comma-separated (fd4cd2194)
- Change `planning issue create` to take a type's meaning or its GitHub name, in any case (7bf314177)
- Fix init failing with `ERR_PNPM_IGNORED_BUILDS` after adding lefthook: the workspace settings now deny lefthook's build script, whose hook install the lefthook step runs itself (a87edd91d)
- Fix generated `lefthook.yml` leaving a dangling YAML anchor when a condition is shared between commands (49b063b6d)
- Remove `.eslintcache` from the generated `.gitignore` (750792b52)
- Change `engrenage issues check` and the agent hooks to reach GitHub through Octokit, bundled into `dist`, so installs are unchanged; a failed request now names its method and URL along with GitHub's message (554d7b731)
- Add `engrenage planning walk check <n>`, reporting a whole issue tree in walk order and its next actionable issue in one run (10f57005b)
- Change sharded test jobs of the generated workflows to run to completion, so one CI run reports every failing shard (f047f44ad)
- Fix a role barrel deleted by sync still listed in its domain's entry until the next sync (a0356ba1d)
- Add the `state` file resource, locating the `.engrenage/` directory that holds engrenage's project state (2ea0c36de)
- Change `engrenage structure` to draw each environment as the project map's box-drawing tree, adding each node's kind, role, effects and classification source (0309554e7)
- Fix a failing sync check, such as `publishing`, discarding the files `engrenage sync` writes: sync writes them, reports every failed check and exits with code 1 (d9b1ecbb2)
- Change tool commands to print their status and success messages on stderr, so machine-readable output like `engrenage eslint --format json` stays parseable (688762b76)
- Change `defineTsdownConfig` to bundle the manifest's `inlinedDependencies` by default (2654f21c6)

## 0.9.0

### Minor Changes

- Change! the library workflows to run check, test and build as parallel jobs; the publish workflow releases in a final job that waits for all three and reuses the build job's output (1b41ec79e)
  - Migrate: update any required status checks to the new job names
- Add the `github.testShards` option, splitting the tests into that many parallel CI jobs through Vitest's `--shard` (1b41ec79e)
- Fix the publish step looking up a private package anonymously, which made changesets retry the published version on every push to the base branch: the release step now receives `NPM_READ_TOKEN` (1b41ec79e)
- Change the publish workflow to serialize its runs of a branch (1b41ec79e)

### Patch Changes

- Change every `engrenage` run, the gate's checks included, to cache compiled modules through Node's compile cache, speeding it up (f1078f997)
- Change the gate to run `typecheck`, `structure --check` and `sync --check` in its own process instead of a new `engrenage` process each, speeding it up: only `tsc` is spawned; `sync --check` runs on its own copy of the config, so its staged files never reach the other checks (96241d0e8)

## 0.8.0

### Minor Changes

- Change! the `agents.budgets` keys `plan`, `block` and `task` to `goal`, `context`, `doneWhen`, `comment`, `backlogEntry` and `debtEntry`, beside a `warn | deny` mode (7173743da)
  - Migrate: rename the `agents.budgets` keys you set
- Remove! the `edit` hooks and commands; `engrenage sync` drops them from `.claude/settings.json` and `.codex/hooks.json` and removes stale engrenage hooks, leaving the project's own (7173743da)
- Add `engrenage gate [--staged | --worktree]`, fixing and checking the changed files (ESLint, Prettier, types, structure, sync, related tests, `agents.gate.commands`) and warning on over-budget backlog or debt entries; the `agents.gate` option; and the lefthook init step with `engrenage sync lefthook`, running the gate before agent commits (7173743da)
- Add `engrenage issues check <number>`, checking an issue against the issue contract; untyped bodies with neither **Goal** nor **Steps** get no structure check (7173743da)
- Add `engrenage agents claude|codex hook github`, checking every `gh issue create|edit|comment` of a shell command, bodies piped from `.draft.md` files included, against the issue contract and the **Goal**, **Context** and **Done when** budgets (7173743da)
- Add `engrenage agents claude hook dispatch`, denying `worker` or `debugger` dispatches whose issue is not ready (7173743da)
- Add `engrenage agents claude hook git` and matching settings rules, denying `--no-verify`, `LEFTHOOK=0` and `core.hooksPath` bypasses of the commit gate (7173743da)
- Add `gate: true` to skill `agent:` blocks, syncing a `Stop` hook that sends a subagent back once with the gate's failures (7173743da)
- Change hook commands to exit with code 2 and a message when they cannot load the CLI (7173743da)
- Add `effort` to skill `agent:` blocks and the `agents.subagentCacheTtl` option (`1h`, synced into `subagentPromptCacheTtl`), and fit each shipped agent's model and effort to its role (7173743da)
- Add a generated project map overview in `.claude/rules/project-map.md` and one map per environment, loaded only for its files, pointed to by the default `structure` AGENTS.md section (7173743da)
- Add the `writing` AGENTS.md section, on by default, with density, structure and length rules for everything agents write (7173743da)
- Add the `issue-walking` skill, walking a planned issue tree and dispatching each task to a worker before reviewing and committing it (7173743da)
- Change plans to be written as indexes and tasks as deltas naming their ancestors, with nested plans bounding what workers read (7173743da)
- Change planner and debugger issue edits to be drafted in `.ai/issues/` and published in one flush, user requests to be weighed in the decision protocol, and Complexity `Trivial` issues to be dispatched at low effort (7173743da)
- Remove links to engrenage repository documents from the shared skills (7173743da)
- Change `default` barrel exports to be named after their directories below the glob's static base when every matched module shares one file name (86bd0b30b)
- Add the selection of the build tool (`build.tool`), the formatter (`format.formatter`) and the preset (`preset`) among the engines extensions contribute; `false` selects none, and an unset `build.tool` or `format.formatter` selects the only active engine (690f393ab)
- Add option values a preset contributes by input path, replacing the defaults of those options; the config's own input wins (690f393ab)
- Change `agents.preferred` to be checked against the agent runtimes extensions contribute (690f393ab)
- Change a `Formatter`, `formatContent` and `formatFile` to receive the loaded config instead of the project root (690f393ab)
- Change `preset` to resolve to the selected preset entry, or `false` (690f393ab)
- Change! the GitHub workflows to be written at the repository root, with the project directory as `working-directory` (7173743da)
  - Migrate: delete workflows left in a nested project's `.github/`
- Add `preset` to the config `engrenage init` writes, except for the `other` project type (7173743da)
- Change commands to start without loading the config modules, and the VS Code sync to load the ESLint engine only when it reads its info rules: hooks that never read the config start in about 0.1s instead of 1.1s (7173743da)
- Remove the `.d.mts` declarations shipped for bin entries (7173743da)
- Change every `commands` environment, `bin` included, to get the `index`, `executable`, `commands` and `actions` roles; a listed role of the same name replaces the layout's (07a0471c1)
- Change `bin` to accept `roles` (07a0471c1)
- Change `structure --check` to fail on a module beside the command group of its name (07a0471c1)
- Add the check of command modules against the `commands` role's default export (07a0471c1)
- Add! reports of functions above a cognitive complexity of 20 (`sonarjs/cognitive-complexity`) or longer than 125 lines (`max-lines-per-function`), and modules longer than 300 lines (`max-lines`), blank lines and comments excluded and test files exempt from the line limits, as the `stylistic` conventions `cognitiveComplexity`, `functionLines` and `fileLines` (738d5e1f4)
  - Migrate: refactor the reported code, raise the limits, or disable the conventions
- Add reports of functions with identical implementations (`sonarjs/no-identical-functions`) as the `stylistic` convention `noIdenticalFunctions` (738d5e1f4)
- Add the `format.maxCognitiveComplexity`, `format.maxFunctionLines` and `format.maxFileLines` options (738d5e1f4)
- Change `config.resolve` to read a section by its key (`config.resolve("git")`), typed by the global `EngrenageSections`; extensions declare their keys in `owns.keys` (49c8d224c)
- Change! `loadConfig` and the callbacks of `defineEslintConfig`, `defineViteConfig`, `defineTsdownConfig`, `defineVitestConfig` and `definePrettierConfig` to receive a `LoadedConfig` read section by section, instead of the flat config (7173743da)
  - Migrate: replace each `config.<key>` with `await config.resolve(<key>Section)`, imported from `@auaust/engrenage` (`sourceSection`, `buildSection`, `gitSection`…); read `src.exports` through `sourceExportsSection`, `typescript.tsconfig.path` through `tsconfigPathSection` and `build.outDir` through `buildOutDirSection`
- Change! `loadConfig` to no longer validate, replacing `validateConfig` with `loadValidatedConfig(cwd?, options?)`, which validates once and reports every failing section and unknown top-level key (7173743da)
  - Migrate: call `loadValidatedConfig` where the config must be valid
- Change! `@auaust/engrenage/config` to export only `defineConfig`, `define`, `loadConfig`, `loadValidatedConfig`, `ConfigInput`, `LoadedConfig` and `Resolvable` (7173743da)
  - Migrate: rename the `Config` type to `ConfigInput` and the value-or-function helper to `Resolvable`; import `ResolvedAgents`, `ResolvedGit`, `ResolvedGithub`, `ResolvedPrettier` and `ResolvedVscode` from their tool entries and `PackageJson` from `@auaust/engrenage/package`; drop `createContext`, `ResolvedConfig`, `InlineRole`, `sourceTestsVariant` and `distTestsVariant`
- Change! `root`, `filesystem` and `configFile` to live in `config.context`, removing `raw` from `LoadedConfig` and the ESLint convention config (7173743da)
  - Migrate: replace `resolve(...paths)` with `config.context.path(...paths)` and `cacheFor(name)` with `(await config.resolve(cacheSection)).for(name)`
- Change! `createEslintConfig`, `createPrettierConfig`, `createTsdownConfig`, `createViteConfig` and `createVitestConfig` to be async, taking the `LoadedConfig` first (7173743da)
  - Migrate: await their results, as in `await createViteConfig(config, …)`
- Change! `formatFile` and every file read, write, glob and process of config loading, `init`, `sync` and the CLI to be async, and the `gitignore`, `prettierignore` and per-environment `tsconfig.path` fields to be promise-valued (7173743da)
  - Migrate: `await` them
- Change! config loading to reject a config file whose default export is neither an object nor a function returning one (7173743da)
  - Migrate: export the config object or its function
- Change the config to load once per project root, shared by the CLI and the definers; `loadConfig.refresh(root)` reloads `engrenage.config.ts` (7173743da)
- Add every option's declared default, shown as `@default` in the generated JSDoc and filled in the loaded config (7173743da)
- Change `src.apis` and `inherits` conflicts to fail when their section is read (7173743da)
- Add the `format` section (`indent`, `indentWidth`, `lineWidth`, `quotes`, `semicolons`, `trailingCommas`, `endOfLine`), defaulting to the former fixed conventions (7173743da)
- Change the `github.workflows` and `tests.dist.tsconfig` defaults to resolve in the config, with `ResolvedGithub.workflowsConfigured` and `ResolvedBuild.configuredOutDir` exposing what was set (7173743da)
- Change! `config.resolve` to take config keys only, `@auaust/engrenage` to no longer export sections, and a section to no longer carry a `name` (44efb4851)
- Change! effect levels to ship for Node built-ins only; third-party imports such as `typescript`, `eslint` or `c12` are now unranked and never reported (c4ac9d917)
  - Migrate: rank the packages you rely on through `structure.effects.modules`
- Change contributed environments to get aliases, located entities, generated and discovered files, published or private code (`code`), project-map root files and ESLint scopes (`files.<name>`, `dir.<name>`) (cf67edc98)
- Change the name of the resolved `tooling.files` to `tooling.rootFiles` (cf67edc98)
- Change the directories an environment's `dirs` adjustment prepends or appends to stay out of every other environment's default `dirs` (cf67edc98)
- Change workspace entry detection to accept any extension of a `modules` language, and ESLint's TypeScript-only import rules to target the `typescript` language's extensions (cf67edc98)
- Add environments contributed by extensions (`environments`) with their level, structure, import grants, tsconfig and owned directories; the project maps, import boundaries and tsconfigs list every active environment in registration order (3c87fe157)
- Change `tooling` to an import category that only `tests` imports, so `src`, `bin` and `scripts` now fail on importing tooling files (3c87fe157)
- Change the directories an environment owns or lists in `dirs` to stay out of every other environment's default `dirs` (3c87fe157)
- Change the data environment to be inactive when none of its directories exists (3c87fe157)
- Add `input(key)` to the config resolver, reading a key's validated input without resolving it (3c87fe157)
- Change `engrenage eslint`, `eslint:fix` and `eslint:suppress` to run without a cache, which kept type-aware rules passing after imported types changed; pass `--cache` to opt back in (0c0cee96d)
- Remove the redundant `--no-cache` from the generated `ci:check` script (0c0cee96d)
- Remove! `eslint.boundaries` and the `eslint-plugin-boundaries` dependency; `auaust/import-environments`, `auaust/import-tests`, `auaust/import-data`, `auaust/import-workspaces`, `auaust/import-layers` and `auaust/import-surfaces` decide from the structure (7173743da)
  - Migrate: drop `eslint.boundaries`, and switch a structure rule off through the ESLint `structure` option (`structure: { importLayers: false }`)
- Add! `auaust/import-specifiers`, reporting relative specifiers an alias covers, self-imports and paths missing from the structure map, in place of `import-x/no-self-import` and `import-x/no-useless-path-segments` (7173743da)
  - Migrate: import through the `#…` aliases
- Change! tests to be forbidden from importing an environment's root file, and each test variant's imports to be checked: `x.test.ts` and `x.test.dist.ts` import public specifiers, `x.test.src.ts` internals (7173743da)
  - Migrate: import the public entry, or rename the test `.src`
- Change! `no-default-export`, `no-internal-imports-in-public-tests` and `no-package-imports-in-source-tests` to the structure rules, and `typesDeclarations` to `typeOnlyRoles` (7173743da)
  - Migrate: rename those rules in your overrides
- Change! a `Convention` to declare the `sections` it reads, its `rule` and `delegates` receiving them with the config context, and the name of its `presets` option to `traits` (7173743da)
  - Migrate: declare `sections` and read them instead of the flat config
- Change! `Delegate` to describe the upstream rule and its options instead of holding the resolved rule (7173743da)
  - Migrate: pass the rule's name and options
- Remove! `StructureLocation` from `@auaust/engrenage/eslint` (7173743da)
  - Migrate: use `Entity`
- Add `defineRoleRule`, role rule modules (`roles/<role>/<key>`) receiving the file's `Entity` and its environment's file names (7173743da)
- Add the `importEffects` convention, following each runtime binding through re-exports to check it against the effect levels (7173743da)
- Add reports of runtime imports from global type-only roles in `auaust/import-surfaces` and `auaust/import-layers`, whose messages name the broken relation and its fix (7173743da)
- Change import boundary linting to run several times faster, leaving `import-x/namespace` to the TypeScript checker on TypeScript files (7173743da)
- Remove the `@stylistic` ESLint plugin, its dependency and the `StylisticRules` type: Prettier owns layout, so configure or disable `@stylistic/*` rules by registering `@stylistic/eslint-plugin` yourself (efd54fef7)
- Add the `extensions` config key, listing extensions to register beside the built-ins, and the `@auaust/engrenage/builtins` entry, listing every built-in extension (644411627)
- Add gate steps contributed by extensions (`gate.steps`) to the `fixes`, `checks`, `commands` and `warnings` stages; the built-in steps run only while their extension is active, so the gate runs no ESLint, Prettier, Vitest or jscpd step and no `typecheck` when that tool is not installed (74f0a745b)
- Change the Prettier extension to activate only when Prettier is installed: without it, no formatter is selected, sync leaves `.prettierignore` alone and the `prettier` key is refused (74f0a745b)
- Change an extension declaring `when: { installed }` to activate only while the project depends on that package; `config.resolve` refuses its keys while it is inactive, and its config input still validates (39f0521f3)
- Add languages contributed by extensions (`languages`) with their file extensions; import cycles follow every language marked `modules`, and aliases target the `typescript` language's first extension (eb2679824)
- Add the observing effect level between confined and effectful (edeee8c3a)
- Change external imports to be ranked by export name using shipped Node and dependency levels and configurable symbol overrides (edeee8c3a)
- Change! `presets: ["library"]` to `preset: "library"` (at most one) and `traits: { enable, disable }`; the `library` preset bundles the `published` trait, which drives the published `package.json` fields, the library tsconfig, dist-mode tests, the library workflows and the library lint conventions (7173743da)
  - Migrate: replace `presets: ["<name>"]` with `preset: "<name>"`
- Change! `tests.files` to `tests.location`, `tests.suffix` and `tests.extension` (7173743da)
  - Migrate: split the glob into those three options
- Change! `tests.layout` to the boolean `tests.mirror` (default `false`) (7173743da)
  - Migrate: replace `tests.layout: "mirror"` with `tests.mirror: true`, and drop any other `tests.layout`
- Change! the names of `bin.layout` and `scripts.layout` to `tree` (default `commands`: the environment root and every non-role directory are command groups, their modules subcommands named after their file), and of `bin.commands` to `bin.entries` (7173743da)
  - Migrate: rename `bin.layout` and `scripts.layout` to `tree`, and `bin.commands` to `bin.entries`
- Change! `build.emptyOutDir` to `build.clean`: `"all"`, `"emitted"` (only the files the previous build emitted) or `false` (7173743da)
  - Migrate: replace `emptyOutDir: true` with `clean: "all"`
- Remove! the `public` domain option (7173743da)
  - Migrate: give each public domain an `entry.ts`
- Add the rejection of each removed key with a message naming its replacement (7173743da)
- Add `typescript.verbatimModuleSyntax` (default `true`); `false` is written into the base tsconfig, resolves every role `typeOnly: false` and turns the type import convention off, and a contradicting `compilerOptions.verbatimModuleSyntax` fails (7173743da)
- Add `setupFiles` to the tests environment, defaulting to the `setup.ts` of the tests root (7173743da)
- Change! `parseMajorVersion` to `parseVersion` in `@auaust/engrenage/package`, yielding a `Version` with major, minor and patch (d16d66217)
  - Migrate: read `parseVersion(specifier)?.major`
- Change `engrenage sync` to fail on a pnpm specifier without a version instead of accepting it as within engrenage's range (d16d66217)
- Change `auaust/no-dynamic-import` to `auaust/no-pointless-dynamic-import`, which reports `import()` of a module the file already imports statically (6744dd305)
- Change `auaust/import-effects` to check `import()` (6744dd305)
- Change Prettier output to keep assigned values beside `=` and `:`: break a destructuring pattern or type annotation first, keep a conditional's test beside the operator, wrap a logical or arithmetic value in parentheses, give a union leading pipes, and let a single value overflow (1ec3f9ab0)
- Change! the `prettier` peer range to `^3.9.0` (1ec3f9ab0)
- Change multiline declaration and expression padding, case padding and object brace newlines to be owned by Prettier, through a layout plugin `createPrettierConfig` appends after every other plugin; padding now also follows lines Prettier wraps (14e318a68)
- Remove! the `stylistic.paddedMultilineDeclarations`, `stylistic.paddedMultilineExpressions`, `stylistic.paddedCases` and `stylistic.objectCurlyNewline` ESLint toggles (14e318a68)
- Remove! the `stylistic.unpaddedSwitches` ESLint toggle; Prettier already strips blank lines at a switch's edges (bce74dcf6)
- Change Prettier's `quoteProps` to `"consistent"`, replacing the `@stylistic/quote-props` ESLint convention (bce74dcf6)
- Remove `@stylistic/arrow-parens` (bce74dcf6)
- Change Prettier output to wrap a breaking logical or arithmetic expression in parentheses as a conditional branch, and as an assigned value whose operand breaks, instead of breaking it bare (52e4dd08b)
- Change statement padding around returns, throws, awaits, yields, breaks, continues, blocks, variable declarations, imports and exports, and the grouping of function overloads, to be owned by Prettier, through its layout plugin (3c3e5d403)
- Remove! the `stylistic.paddedReturns`, `stylistic.paddedThrows`, `stylistic.paddedAwaits`, `stylistic.paddedYields`, `stylistic.paddedBreaks`, `stylistic.paddedContinues`, `stylistic.paddedBlocks`, `stylistic.paddedVariableDeclarations`, `stylistic.groupedOverloads`, `imports.paddedImports` and `imports.paddedExports` ESLint toggles (3c3e5d403)
- Remove! `importRulesSection` from the root entry (2ebdfc9b8)
- Add the boundary checks' import grants to project maps (2ebdfc9b8)
- Remove! `loadConfig`, `loadValidatedConfig`, `LoadedConfig`, `PackageType` and `PublishAccess` from the root entry, which exports the config section values and shared path and sync types (7173743da)
  - Migrate: import the loaders from `@auaust/engrenage/config` and `PackageType` and `PublishAccess` from `@auaust/engrenage/package`
- Change! `syncBlocks`, `syncFiles` and `syncIgnoreFile` to live in `@auaust/engrenage/blocks/internals`, `filesIn` in `@auaust/engrenage/filesystem/internals` and `validate` in `@auaust/engrenage/options/internals`, with no stability guarantee (7173743da)
  - Migrate: import them from there, or stop depending on them
- Change package entries to derive from the public domains, adding `format`, `package`, `baseline` and `roles`; tools format through the `Formatter` port (7173743da)
- Add `structure.internals` and `<environment>.domains.<path>.internals`, exposing a domain's `index.ts` under `<subpath>/internals` with no stability guarantee (7173743da)
- Add `definePrettierConfig` to `@auaust/engrenage/prettier`, mapping the `format` section with the project's plugins and overrides; the default export stays the defaults-only config, and `engrenage init` writes `prettier.config.ts` only for custom rules (7173743da)
- Change entries to build to `dist/<specifier>.mjs`, public specifiers unchanged (7173743da)
- Change! `@auaust/engrenage` to private and `UNLICENSED`, so every install needs an npm account of the `@auaust` organization (7173743da)
  - Migrate: before upgrading, create an npm read token, store it as the `NPM_READ_TOKEN` GitHub secret, and give it to hand-written workflows and other install environments
- Change! the synced library workflows to install with the `NPM_READ_TOKEN` secret (`registry-url` on `actions/setup-node`, `NODE_AUTH_TOKEN` on the install step only), publishing staying tokenless OIDC (7173743da)
  - Migrate: give every consumer repository `NPM_READ_TOKEN` before its CI runs the upgraded workflows
- Change! a published project with neither `visibility` nor `publishConfig.access` to resolve as `private` (7173743da)
  - Migrate: set `visibility: "public"` to keep publishing publicly, and rename unscoped private packages under a scope
- Add! the `publishing` sync target, failing `engrenage sync` and `sync --check` on a configuration that could publish a private package publicly: `"private": true` on a published root, a `publishConfig.access` or changesets `access` off the visibility, an unscoped or provenance-enabled private package, or credentials in a project `.npmrc` (7173743da)
  - Migrate: fix what it lists
- Add the top-level `visibility` option (`public` or `private`), falling back to `publishConfig.access`, then `private`; `engrenage init` asks it and derives the license from it (7173743da)
- Add the sync of `publishConfig.access` from the visibility at the root and in every workspace of a published project, of `"private": true` at the root of an unpublished one, and of the changesets `access` (7173743da)
- Add the `workspaces` option (globs, a package name pattern such as `@scope/app-{dir}`, tsconfig options), syncing `pnpm-workspace.yaml#packages` and each workspace's managed `package.json` keys and `tsconfig.json`, included by tsdown, Vitest, ESLint and the base tsconfig, a workspace importing another only as a declared dependency (7173743da)
- Change dist-mode tests to test libraries' built package through public specifiers, failing on any resolution into the sources, and to skip the managed `tsconfig.tests.dist.json` without the `published` trait (7173743da)
- Remove! the generated `#src/*` alias beside source namespace aliases, and root index or entry file aliases such as `#entry` (9ccc70059)
  - Migrate: import through namespace aliases
- Change `.gitignore`, `.prettierignore`, ESLint's ignores and `files.generated` to derive from file resources, so a custom `cache.dir` and an extension's uncommitted files are ignored (fcb7767b9)
- Remove `createProjectIgnores` from `@auaust/engrenage/git`, and `lockfileIgnores`, `eslintIgnores` and `changelogIgnores` from `@auaust/engrenage/prettier/constants` (fcb7767b9)
- Change `defineEslintConfig` to fail on an unreadable tsconfig instead of leaving the build output unignored (fcb7767b9)
- Add role presets contributed by extensions (`roles`) with the subpath exporting them, their environments and needed traits; `engrenage init` renders the generated config's role imports and lists from them (802855eef)
- Change! role rule modules to tool-agnostic `{ tool, rule }` modules, so ESLint applies only `tool: "eslint"` ones, rejecting a raw rule module (`{ create }`) (802855eef)
  - Migrate: wrap each raw rule module with `defineRoleRule` from `@auaust/engrenage/eslint`
- Add the `extension` role preset, carrying its `extension-imports` rule, to `@auaust/engrenage/eslint/roles`, which loads without ESLint (802855eef)
- Change a bin directory's entry to build from its `executable.ts` instead of its `index.ts` (bc36ac8fa)
- Change `engrenage help <name>` to show every option of a root command (bc36ac8fa)
- Fix the `eslint` command's description claiming an ESLint cache (bc36ac8fa)
- Remove! the `EntryValidator`, `ValidationResult` and `ValidationIssue` types; slot `entry` validators are typed by `StandardSchemaV1` from `@standard-schema/spec` (42f3b8a0c)
  - Migrate: import `StandardSchemaV1` from `@standard-schema/spec` instead
- Add `.namespace.json` and `.domain.json` beside structure directories, read as namespace and domain declarations merged with the config's `structure`; nodes they alone declare resolve with source `metadata` (9ec9d8970)
- Change a domain's own declaration to override only the fields it sets of a matching domain glob (9ec9d8970)
- Add JSON Schemas for `.namespace.json` and `.domain.json` under `@auaust/engrenage/schemas/*.json` (cfb70908d)
- Add the mapping of both metadata files to their schemas in `.vscode/settings.json` `json.schemas` (cfb70908d)
- Change! each environment to get only the roles it lists in `roles`, built from presets (`src: { roles: [index(), entry(), utils({ nesting: 1 })] }`) (7173743da)
  - Migrate: add the `roles` of `src`, `tests`, `scripts` and `tooling` to `engrenage.config.ts`, with `entry()` when published; `engrenage init` writes them for new projects
- Change! a domain to become public by its `entry.ts` (the renamable `entry` role), which re-exports the public subset of its `index.ts`; the root package entry is `src/entry.ts` (7173743da)
  - Migrate: move each public domain's exports into an `entry.ts`
- Change! ESLint, `prettier:all` and the `tooling` environment to scope to the declared environments instead of `**`, `tooling` defaulting to the root config files and `tooling/` (7173743da)
  - Migrate: declare any other directory to keep it checked
- Add the structure description per environment (`namespaces`, `domains`, `optOut`, `strictness`), exposed as `structureSection` with its import rules as `importRulesSection` (7173743da)
- Add the `@auaust/engrenage/roles` entry with `createRolePreset` and the presets `index`, `entry`, `constants`, `declarations`, `types`, `utils`, `errors`, `enums`, `ports`, `adapters`, `fixtures`, `setup`, `schemas`, `components`, `hooks`, `contexts`, `pages` and `styles`, each call overriding any default (nested `roles`, `aliases`, the `constants` and `index` file names) (7173743da)
- Add the role field `effects` and `structure.effects` (`levels`, `modules`, `fallback`): a ranked module imports at runtime only from roles and modules of its level or purer (`pure`, `confined`, `effectful`); `utils/` is confined and may import other domains' `utils/` through their `index.ts` (7173743da)
- Add the role field `typeOnly` (on for `types` and `ports`): such modules declare no runtime value and import anything their domain may, type-only (7173743da)
- Add the role property `rules`: ESLint rule entries applied to the role's own files (7173743da)
- Add the role options `strict`, `required` and `unique`: only the files nested roles name at the role's root, at least one, at most one file per owning location (7173743da)
- Change files at a role's root that a nested role's `file` globs match to classify as that nested role, `file` accepting a callback over the owning location and `fileDescription` for maps (7173743da)
- Change a file named like the index file to count as an ordinary module in a role with `index` off (7173743da)
- Change `constants` to a public role peers and lower layers may import (7173743da)
- Change `tooling` to import `src` like `scripts` does, never `bin`, `scripts`, `data/` or `tests` (7173743da)
- Add `aliases`, `src.aliases` and `src.bundled`; `engrenage sync aliases` generates `package.json#imports` and the bundled tsconfig `paths`, and `src.bundled` sets the src tsconfig `module` and `moduleResolution` (7173743da)
- Add `engrenage structure`, printing each directory's classification, each role's effect level and runtime import cycles; `--check` fails on unclassified directories of strict environments, cycles and broken `required` or `unique` roles, type-only imports never counting toward a cycle (7173743da)
- Fix tests mirror directories read as the role their name matches (7173743da)
- Change! each environment's structure to be declared as one nested tree under `<environment>.structure`, replacing the flat `namespaces` and `domains` records keyed by path: the root namespace takes `layers`, `relation`, `purpose` and `roles`, and every namespace and domain nests its children under `namespaces` and `domains`, keyed by directory name or, for domains, a one-segment glob (001dbcf98)
  - Migrate: nest each path-keyed `namespaces` and `domains` entry under its parent in `<environment>.structure`, moving the `"."` namespace's fields to the structure root: `domains: { "core/model": … }` becomes `structure: { namespaces: { core: { domains: { model: … } } } }`
- Add sync targets contributed by extensions, built-in or listed, run in order of the files they read and produce (aa29d4015)
- Add the active sync targets, in run order with their flags, to `engrenage sync --help` (aa29d4015)
- Change `engrenage sync` to reject the `changesets` target when `@changesets/cli` is not installed (aa29d4015)
- Change tsdown builds to fail on warnings locally too, as CI already did (98f0c84ea)

### Patch Changes

- Change walked leaves to complete on the agent's final report (a304cef5c)
- Change walkers to stay inactive between agent events, and workers, debuggers and consultants to be limited to their final report (a304cef5c)
- Change workers and debuggers to report only once the worktree gate passes (a304cef5c)
- Change Codex task contexts to be isolated, and agent coordination, verification and tool output to be bounded (bf131d60c)
- Change the instructions to allow scoped corrections required by project rules without consultant escalation (bf131d60c)
- Change the analyser to record its findings, without being asked, in Resource issues (Material `Report`, `Specification` or `Reference`) and Idea issues, drafted in `.ai/issues/` and published in one flush (1c5dfe675)
- Fix the planner's field mechanics, which posted single-select values as arrays (1c5dfe675)
- Add the `analysis` AGENTS.md section, on by default: agents read each request as a hypothesis, work out its ideal solution, map it onto the codebase and adopt only the reach their role allows, and weigh dependencies by size, use and maturity instead of avoiding them (68fb2348b)
- Add the `discarded-solutions` rule, on by default: agents log each solution they set aside in `.ai/discarded.md`, so recurring ones surface as candidates (68fb2348b)
- Add the `analysis` skill and its `analyser` agent, analysing a request or part of the project in depth and reporting its ideal, reach and a recommendation (68fb2348b)
- Change planners to pause on every costly reach of a request, however it is worded (68fb2348b)
- Add the `agent-friction` rule, on by default: agents log in `.ai/friction.md` each retry, workaround or lookup their tools and workflow cost them, so recurring stumbles surface as fix candidates (ace51600e)
- Change the analyser to read the agent-friction log alongside the discarded-solutions log (ace51600e)
- Change agents to lint by hand only named files, with `--fix` (3b57e135e)
- Change agents to correct architectural violations only in the code their change rewrites, recording the others as debt markers, discarded solutions or backlog entries (39f071673)
- Change `engrenage help` to show every option of the `agents` and `pnpm` subcommands (1c5a1e091)
- Change the structure lint rules to treat a `#…` alias import of another domain's public entry as a public entry (27cf1c83c)
- Change `auaust/import-effects` to rank a namespace import of an entry by the roles declaring its exports (27cf1c83c)
- Add a `types` barrel mode re-exporting matched modules with `export type * from` (df7de2821)
- Change `@barrel` blocks of `entry.ts` files to be filled as well as `index.ts` ones (df7de2821)
- Fix Claude worker and debugger dispatches going unchecked: the generated hook now runs on all `Agent` calls, since Claude Code never applied its `Agent(worker)` and `Agent(debugger)` filters (9b958889c)
- Change tool commands to kill their child processes when their run is interrupted (2e1597456)
- Add Codex workflow roles generated with inherited models and Complexity effort profiles (1df13fab5)
- Add the sync of installed skill invocation policies and workflow dispatch instructions (1df13fab5)
- Add an `extend` loader to `defineCommand` and `defineLazyCommand`, adding project-dependent arguments and options to a command before it parses or shows its help (af06ef983)
- Add a `commit-msg` hook rejecting agent commits whose `Closes` and `Towards` lines are separated by blank lines (fae6fae35)
- Add an autofix turning complex concise arrow bodies into blocks with an explicit `return` (f642b7e30)
- Change `ConfigInput` to be typed as the global `EngrenageConfigInput`, generated from the built-in extensions' keys and augmentable by other extensions (2147ce358)
- Change `loadValidatedConfig` to validate the config input of every registered extension's key (40c857938)
- Add the registered extensions to the error for an unknown config key (40c857938)
- Change the `tests.dist` tsconfig to type-check only the plain and `.dist` tests, the setup file and the declarations, so `.src` tests no longer bring source into `typecheck:dist` (92109faf8)
- Remove `import-x/export` and `import-x/default`, which TypeScript already checks (60f00e25f)
- Add `engrenage jscpd`, detecting duplicated code in the project's code files outside fixtures and generated files (d86a3897c)
- Add a warning in `engrenage gate` about clones the changed files add, when the project depends on jscpd (d86a3897c)
- Add the jscpd init step, installing jscpd as a dev dependency (d86a3897c)
- Change the gate's budget warnings to be grouped under a `budgets` heading (d86a3897c)
- Change ESLint conventions to read their sections by config key: `Convention.sections` lists `ConfigKey`s, and `defineEslintConfig` no longer loads the Git tool (6298d448d)
- Change `engrenage eslint` to apply nested `.gitignore` files, each scoped to its own directory as Git does (c5cf3d6d5)
- Fix `auaust/no-unnecessary-type-parameters` reporting type parameters that reach an inferred return type through `NoInfer` (7dd8c3a34)
- Change `return undefined;` in functions typed `void` or `undefined` to be reported once, through `auaust/no-useless-undefined` only (7b9b60084)
- Change a config key to be refused while its extension's `requires` are unmet, naming the unmet requirement (73762b46d)
- Fix an extension with unmet `requires` failing every file resource instead of only its own (73762b46d)
- Change a tool's file resources to be picked up once a staged `package.json` adds its package (73762b46d)
- Change a malformed listed extension or slot entry to be rejected when the config loads, naming its path, instead of failing later on first read (aade1dddf)
- Add file resources: extensions declare the files they own under `owns.files`, located through the `resources` config key, and open them to other extensions' `owns.parts` (e0a19cb9a)
- Change gate commands to run alongside the built-in checks (5845ba79c)
- Change the agent gate to run the changed domains' tests instead of every related test, when the tests mirror the source (24b8c69db)
- Change gates in one worktree to wait for each other (36e43b4e6)
- Change commits to reuse an unchanged stop pass (36e43b4e6)
- Change a gate to fail when its files change while it verifies them (36e43b4e6)
- Change `engrenage issues check` and the dispatch hook to count issues closed by a local `Closes` commit as closed (8ae0bb817)
- Add reports of sub-issues and blocking issues as open, closed by a local commit or closed on GitHub, and the listing of the local commits `Towards` the checked issue (8ae0bb817)
- Change walkers to brief workers with the commits `Towards` their issue, and to read local closes from `engrenage issues check` (8ae0bb817)
- Add the listing of an issue's open sub-issues to walk first to `engrenage issues check`, apart from the issue's own findings (3ca85605d)
- Change walkers to walk open sub-issues while handling their parent's own findings (3ca85605d)
- Remove repeated rules from the walking, implementation, debugging and planning skills (3ca85605d)
- Add a safeguard protecting local files from commit additions and modifications while allowing deletions (917510cea)
- Change the local-file safeguard to run for human commits through Lefthook (917510cea)
- Change `auaust/object-curly-newline` to expand inline object values when a sibling property value needs newlines (28b0779fe)
- Change standalone and assigned awaits to be surrounded with blank lines (a4f6c9239)
- Change break, continue and yield statements to be surrounded with blank lines (a4f6c9239)
- Change the concise-arrow convention to match statements by attribute instead of subtree search, cutting its selector cost (344847de0)
- Change planners to place checkpoints only between groups of Steps (6bc2f579f)
- Add missing shared pnpm workspace settings on `engrenage sync`, keeping project entries and explicit denials (c9defe119)
- Change `prettier:all` to format the workspaces and the files engrenage owns, beside the declared environments (d2b35037d)
- Add the `prettier.plugins` slot: extensions contribute Prettier plugins, loaded into every Prettier configuration engrenage builds, with options for the files each plugin covers (2075058ea)
- Change the project map overview to consolidate role contracts and effect levels (36e72278f)
- Change map selectors to include root tooling files, and empty environment maps to be omitted (36e72278f)
- Add the check of worker and debugger dispatch readiness in Claude and Codex (8dc1dd921)
- Change verification failures to return through both runtimes, and passing stop state to be cleaned (8dc1dd921)
- Add diagnostics of local agent configuration and unresolved runtime trust (8dc1dd921)
- Add the `shopify-app` preset: `extensions/*` workspaces with Preact and Polaris types, Shopify host files left unformatted (73e025773)
- Add the `shopify-theme` preset: Liquid formatted through `@shopify/prettier-plugin-liquid`, Vite's output in `assets/` ignored (dadb72744)
- Add a warning in `engrenage structure` on each domain without a purpose (56349e80d)
- Change the synced environment tsconfigs to enable `incremental`, so `engrenage typecheck` reuses its previous build (7407541e2)
- Fix `engrenage typecheck` failing when every environment sets `check: false`: it passes (0d6666e68)
- Change sync to keep a project's own entries in the VS Code setting arrays it writes, such as `eslint.rules.customizations` (950972fc6)
- Change VS Code to propose non-relative import paths, such as the `#…` aliases, instead of relative ones (7cf641e4c)
- Add reports and fixes of concise arrow bodies that do not stay on the line of their `=>` in `auaust/no-complex-concise-arrows` (99d75cfb3)

## 0.7.0

### Minor Changes

- Change! baseline environments to type built-ins from TypeScript ES libs selected from the snapshot, written to `lib`, instead of `noLib` and `typescript-baseline-lib` (8a466b48d)
- Change! `<env>.tsconfig.lib` to be accepted for a baseline environment, replacing or adjusting the selected libs (`esnext.*` libs are added through `append`) (8a466b48d)
- Remove! `typescript-baseline-lib` from the peer dependencies and from what `engrenage init` adds; projects can remove it from their `devDependencies` (8a466b48d)
- Change! a `src.apis` library group whose lib is already selected to be left out of `types` with a warning (8a466b48d)
- Add the `disposable` and `float16` groups to `src.apis`: they type `Symbol.dispose`, `Disposable`, `Float16Array` and `Math.f16round` in a library's own source, which are not Baseline widely available, while a consumer still resolves them from its own lib only (eb175e05d)
- Add documentation of every option of the `Config` interface with where its value is used, its default and what unsetting it does, generated from the config schema by `pnpm support codegen config` (441d7f604)
- Change library entries to import each other through the package's own name, so namespaces, module state and classes keep one identity across entries (`entry-self-references` tsdown plugin, switched off with `plugins: { "entry-self-references": false }`) (e6af4b7ae)
- Change `src.apis` to be typed and validated against the known API groups, with completion in editors and an expected-values error for an unknown group (b38f39a10)
- Add the `auaust/no-return-undefined` rule, reporting `return undefined;` in functions with a return type annotation, with a fix to `return;` (1c77c5021)
- Change engrenage's pnpm range to pnpm 12: `engrenage sync` warns about projects on pnpm 11, and `engrenage pnpm upgrade` moves them to pnpm 12 (edaac3ca7)
- Change the pnpm of a project to be compared with engrenage's declared pnpm range instead of its major, warning below and above it (1061635ff)
- Change `engrenage pnpm upgrade` to write the highest pnpm within engrenage's range, warn instead of failing for a newer pnpm, and ask before moving it back into the range (`--yes` accepts) (1061635ff)
- Change `engrenage init` to declare the highest pnpm within engrenage's range when the project declares none (1061635ff)
- Add warnings during `engrenage sync` about a missing pnpm declaration, a pnpm major other than engrenage's, a legacy `packageManager` field and an obsolete `only-allow` preinstall script, without ever failing the check (0a62dd434)
- Add `engrenage pnpm upgrade`, which moves the project to the latest pnpm within engrenage's major, removes the obsolete fields and re-pins the lockfile (0a62dd434)
- Add the type-aware `auaust/prefer-valued-return` rule, warning about an empty `undefined` guard followed by a single valued return, with a fix wrapping the return in the negated check, skipped under `noImplicitReturns` (8e04855ce)
- Change command failures to print as a message with its causes, and the stack trace only in debug mode (0180ad96e)
- Add the `debug` option, the `--debug` flag and the `ENGRENAGE_DEBUG` environment variable to enable debug mode (0180ad96e)
- Add the `plugins` option to `defineTsdownConfig` to turn built-in tsdown plugins off by name (8aacb4246)
- Change the names of the empty-namespace plugins to `engrenage:empty-namespaces:find` and `engrenage:empty-namespaces:declare` (8aacb4246)
- Change `createOutDirGuard` to take the plugin name as its first argument: `createOutDirGuard(name, { packageName, outDir })` (e9e7a07e7)
- Add `outDirGuard` and `pluginPrefix` to `@auaust/engrenage/vitest/constants` (e9e7a07e7)

### Patch Changes

- Remove `noLib`, a `null` `lib` and the baseline and API `types` from a tsconfig whose environment has no baseline runtime (5b1258882)
- Change sync to replace a stale `lib: null` of a baseline tsconfig with the selected libs (17b7bb84f)
- Change `import-x/namespace` to allow computed member access on namespace imports (63e39a697)
- Change `src.baseline` to optional: without it, sync warns and leaves the baseline libraries, types and build target out (6b3cf5f7a)
- Change `src.apis` to be rejected without `src.baseline` (6b3cf5f7a)
- Change an unresolvable agent `@reference` to warn and leave its block untouched instead of failing init and sync (811b63384)
- Change a `syncBlocks` filler to accept returning `undefined` to keep its block as it is (811b63384)

## 0.6.0

### Minor Changes

- Add the `agents.attribution` option: `false` hides Claude Code's commit and pull request attribution in `.claude/settings.json` and syncs a `no-attribution` rule, `true` drops engrenage's hiding value and syncs an `attribution` rule, and leaving it unset touches neither (6b9d0a922)
- Add `attribution: false` to the config `engrenage init` generates (6b9d0a922)

### Patch Changes

- Change the implementation section to allow only directive, `@debt`, project-defined documentation and user-requested comments, turning any other comment the code seems to need into a `@debt` marker (1c327b840)
- Change debt markers to be added within the task that notices them, files only read included, and the debugger's debt marking to cover what it notices while diagnosing (1c327b840)
- Add a default `git` agent rule: no push by default, commit only to separate several tasks and otherwise suggest the message, `<type>: <summary>` subjects from a table of commit types whose summary is the label recalling the main change, a body of only one `Closes` or `Towards` line per issue, GitHub writes only in AUAUST repositories (ae9e0ca32)
- Remove the repeated "leave changes uncommitted" lines from the skills and the GitHub line from the implementation section, now carried by the `git` rule (ae9e0ca32)
- Add a "Writing instructions" group to the instruction-maintenance section: rules in the writer's own words, correct by precise application rather than by listed cases, one imperative rule per sentence, the lightest structure that fits, merged with overlapping rules, applied wherever agent instructions are drafted, issues and backlog entries included (b4dd1ccab)
- Change the planner and backlogger to investigate every question and keep under **Questions** only what investigation cannot settle, with findings and candidate answers (9b473290d)
- Add one rule in the planning, backlog and debugging skills removing or reducing a backlog or debt backlog entry in the same run once an issue tracks its work (9b473290d)
- Change issue prerequisites to be listed as issue numbers only, and future instruction changes to be planned as intent, constraints and target file (9b473290d)
- Change the decision-protocol section to a table of situations and actions, with one complete definition of a real choice (5a08b6a47)
- Change agents to stop on requests only when they contradict the rules or add architectural debt, and to mark any other debt instead (5a08b6a47)
- Change the generated-files rule to move from the TypeScript section to the implementation section, and the verification section to drop the repository-specific test location (5a08b6a47)
- Change the code-style rules ESLint does not fix to be listed one per item, and the sibling-statement spacing rule to be stated without examples (5a08b6a47)
- Change the planner to point to the worker skill instead of restating how workers resolve questions (5a08b6a47)
- Change unknown config keys to be reported as `Unknown key "<key>"` instead of valibot's `Invalid key: Expected never`, so options removed or renamed since an earlier version (such as the `code` group, moved to the environments in 0.5.0) read as such (d047120d0)

## 0.5.0

### Minor Changes

- Change `engrenage sync agents` to maintain the frontmatter keys engrenage generates in skills, agents and rules (`name`, `description`, `model`, `disable-model-invocation`, `disallowedTools`, `paths`): it overwrites them, adds missing ones and removes those the source no longer produces, and `sync --check` reports the drift; keys engrenage does not generate are never touched (b28cdce2a)
- Add the `# @preserve <key>,<key>` YAML comment in a generated file's frontmatter to keep the listed keys as they are (b28cdce2a)
- Change the `src.apis` declaration groups to be generated from the `lib.dom.d.ts` of TypeScript with `pnpm support codegen apis`, instead of shipping hand-written copies; `--check` runs in CI (ed7fedfd7)
- Add `setInterval` and `clearInterval` to `timers`, `randomUUID` and `subtle` to `crypto`, and the full `Performance` interface to `performance` (ed7fedfd7)
- Add the `console`, `url`, `encoding`, `events`, `abort`, `exceptions`, `microtasks`, `streams`, `compression` and `blob` groups (ed7fedfd7)
- Change declarations shared by several groups to be emitted once in `apis/shared/common.d.ts`, which the group files reference, so any combination of groups type-checks without `skipLibCheck` (ed7fedfd7)
- Change timer handles to be typed `number`, the DOM signature (ed7fedfd7)
- Add! the `backlog-handling` skill and its Claude Code `backlogger` agent, which bring backlog entries up to date and file the ones ready for action as issues in AUAUST repositories; backlog setup installs it (c1d7c2779)
  - Migrate: run `engrenage agents skills add backlog-handling`
- Remove backlog entries once a GitHub issue tracks their work, in the backlog template (c1d7c2779)
- Add the `debt-harvesting` skill and `banker` agent, which harvest `@debt` markers into `.ai/debt.md`; the backlogger takes entries from it (2d44c5993)
- Change! the JavaScript built-in types of a baseline `src` to derive from the consumer-installed `typescript-baseline-lib`: `noLib: true`, no `lib`, `typescript-baseline-lib/year/<Y>` first in `types` and `target: "ESNext"`, with `Y` the last Baseline year entirely widely available at the `src.baseline` snapshot (e62fdc4bd)
- Remove! the `tsconfig/baseline/*.json` and `tsconfig/node/*.json` presets; Node environments get `lib` and `target` `ESNext`, with the Node surface from the installed `@types/node` (e62fdc4bd)
- Change! `src.baseline` (or `src.node`) to be required when the `src` environment is active, and `<env>.tsconfig.lib` to be rejected on baseline runtimes; `engrenage init` writes the current month (e62fdc4bd)
- Change! `typescript-baseline-lib`, `baseline-browser-mapping` and `node-releases` to peer dependencies, installed by `engrenage init` (e62fdc4bd)
- Change Node majors to be validated against `node-releases` instead of the removed preset files (e62fdc4bd)
- Add `engrenage debt [--json]`, which lists the `@debt` markers of the project through the `debt-markers` lint rule, whose new `list` option reports well-formed markers instead of malformed ones (09e6a4711)
- Add! the default `debt-markers` agent rule, which tells coding agents to mark technical debt with `@debt` comments in the code they change (f33d5e8eb)
  - Migrate: run `engrenage agents rules add debt-markers`
- Add! the `debugging` skill and its Claude Code `debugger` agent, on Opus, which investigates problems, fixes them at their root when the fix is contained and otherwise writes the fix into a GitHub issue for a worker (065374a77)
  - Migrate: run `engrenage agents skills add debugging`
- Change the `worker` agent to be routed only to issues whose fix or steps are already written, stopping on an issue with no Steps (065374a77)
- Add `runtime.node`, `bin.node`, `src.baseline` and `src.node` options, resolved into a `runtime` per environment with the browser and Node minimums derived from the baseline snapshot (9a7341654)
- Add the newest baseline snapshot as `src.baseline` to the `engrenage.config.ts` created by `engrenage init` (9a7341654)
- Add `src.exports`, `bin.commands` and the `data` environment with its `data.exports` to declare what each environment exposes, resolved into `config.src.exports`, `config.bin.commands` and `config.data`; without `src.exports` and `bin.commands`, entries still come from the tsconfig `paths` and the `bin.dirs` files (66637746e)
- Change the tsdown build to fail when `src` and `data.exports` expose the same subpath (66637746e)
- Change the tsdown `customExports` option to `data.exports` in the engrenage config (66637746e)
- Change `engrenage sync` to create the base `tsconfig.json` when it is missing (6d0c51970)
- Change `engrenage init` to no longer write tsconfig files; it creates `src/index.ts` for a new library and leaves the tsconfigs to sync (6d0c51970)
- Change the `source`, `test`, `bin`, `scripts` and `code` config groups to the `src`, `tests`, `bin`, `scripts` and `tooling` environments, each resolved into `config.src`, `config.tests`, `config.bin`, `config.scripts` and `config.tooling` with its `active` state (1704d157d)
- Add `config.files`, aggregating the environments' `generated`, `discovered`, `fixtures`, `published` and `private` globs (1704d157d)
- Change! the keys `source` to `src`, `test` to `tests`, `test.fixtureFiles` to `tests.fixtures`, `code.files` to `typescript.files`, `code.configFiles` to `tooling.files`, and `code.generatedFiles` and `code.discoveredFiles` to the `generated` and `discovered` lists of each environment, relative to its `dirs` (1704d157d)
  - Migrate: move each of these keys to its new name, rewriting the moved `generated` and `discovered` globs relative to each environment's `dirs`
- Add `defines` to the `src`, `tests`, `bin` and `scripts` environments, and accept `false` to disable any environment (1704d157d)
- Change the dirs and globs of every environment and `typescript.files` to accept list options (1704d157d)
- Change the names of the ESLint scope references `files.source` and `dir.source` to `files.src` and `dir.src`, and of `files.config` to `files.tooling` (1704d157d)
- Add the `ListOption`, `ListAdjustment` and `ManagedListOption` config types: a list replaces its default, adjusts it with `prepend`, `append` and `exclude`, resets it with `true`, or leaves it unmanaged with `false` where that differs from an empty list (4a9d962e0)
- Add the `tsconfig` target to `engrenage sync`: it writes only the fields engrenage manages into the base and each owned environment tsconfig, leaves `false` lists and `unmanaged` scalars alone, applies `compilerOptions` as given and creates the tsconfig of every active environment (a0ace2917)
- Add the `package` sync target, writing `devEngines.runtime`, and for the library preset `engines.node`, `bin` and `files`, from the config on `engrenage sync`; `devEngines.runtime` pins `runtime.node` with `onFail: "error"`, so CI runs the chosen Node major (87557566d)
- Change! the `scratchpad` agent rule to the `scratchpad` skill and its Claude Code `scratcher` agent, which triage scratchpad notes into the backlog strictly locally (53ca49957)
  - Migrate: delete `.claude/rules/scratchpad.md` and run `engrenage agents skills add scratchpad`
- Remove the scratchpad routing line from the `backlog` section (53ca49957)
- Change the `implementation` section to restrict GitHub writes to AUAUST repositories (53ca49957)
- Add the `tests.json`, `node/24.json` and `baseline/2026-10.json` tsconfig presets, and extend `tests.json` from `library.dist.json` (237bf0ddc)
- Remove `target` from `base.json` (237bf0ddc)
- Change `library.json` to set `types: []` and `exactOptionalPropertyTypes` (237bf0ddc)
- Change the tsconfig of new libraries to extend the newest baseline snapshot (237bf0ddc)
- Change new projects to pin `typescript` to an exact version (237bf0ddc)
- Change type checking to cover every referenced project when the tsconfig has references (237bf0ddc)
- Change bundled declarations to declare the namespace of empty module entries (237bf0ddc)
- Add `cache.dir` and `config.cacheFor(packageName)` to place every tool cache under one root, removing the eslint `defaultCacheLocation` constant (237bf0ddc)
- Add the rule requiring a blank line before a `throw` that follows other statements (237bf0ddc)
- Add `AGENTS.override.md` to the project block of the synced `.prettierignore` when Codex is a preferred agent (237bf0ddc)
- Change engrenage to require Node 24 to install (237bf0ddc)
- Add the precedence of scoped rules, task references and tool configuration to the shared instructions (237bf0ddc)
- Remove the migration of `.claude/backlog.md` (237bf0ddc)
- Change `engrenage sync` to generate the `extends` of every managed tsconfig: the base extends the engrenage `library.json` or `base.json`, environments extend the base and the `tests.dist` variant extends the tests tsconfig, each as a path relative to its own directory (0c69500a4)
- Change the `include` of each environment tsconfig to derive from its `dirs`, the environments inheriting it and the env file when it defines, expanding brace patterns that tsconfig globs do not support (a4e42d180)
- Change the tests tsconfigs to exclude the `tests.fixtures` (a4e42d180)
- Add the `tsconfig.exclude` managed list option to every environment (a4e42d180)
- Change `typescript.tsconfig` to a group (`path`, `extends`, `compilerOptions`, `unmanaged`) and `typescript.distTsconfig` to `tests.dist.tsconfig.path`, defaulting to `tsconfig.tests.dist.json` (dc01af700)
- Add a `tsconfig` group (`path`, `inherits`, `extends`, `include`, `lib`, `types`, `compilerOptions`, `unmanaged`, `check`) to the `src`, `tests`, `bin`, `scripts` and `tooling` environments and to `tests.dist`, resolved into `config.<environment>.tsconfig` with its owner, following `inherits` and failing on cycles and conflicting options (dc01af700)
- Add a warning when the base tsconfig is not named `tsconfig.json` (dc01af700)
- Change `engrenage sync` to write `build.outDir` into the `src` tsconfig's `compilerOptions.outDir` when it differs from the `outDir` the tsconfig inherits, so `tsc` and editors build into the same directory as tsdown and Vitest (967696c71)
- Change the package-name `paths` of the base tsconfig to generate from `src.exports`, leaving every other alias untouched (6d5b092bc)
- Change the `tests.dist` tsconfig to set `paths: {}`, so Node resolves the package through its `exports` (6d5b092bc)
- Change `engrenage sync` to write `compilerOptions.target`, `lib` and `types` of each environment tsconfig from the environment's runtime: a baseline snapshot gives its target and libs with no types, a Node major gives its target, libs and `node` types; `lib` and `types` accept list adjustments, and `compilerOptions.target` overrides the target (3f6734cff)
- Change the base tsconfig to a solution: `files: []` and `references` to every owned environment tsconfig with `check: true` (fa6f0e762)
- Change every environment tsconfig to set `compilerOptions.tsBuildInfoFile`, under `<cache.dir>/typescript` (fa6f0e762)
- Change the `tests.dist` tsconfig to set `skipLibCheck: false` (fa6f0e762)
- Change `createTsdownConfig` to set tsdown's `target` from the resolved `src` runtime (the baseline browsers and Node minimum, or the Node major) instead of falling back to `engines.node` (c2758679c)
- Change `engrenage typecheck:dist` to check the `tests.dist` tsconfig, failing clearly when the variant is disabled, its file is missing or `tests` is inactive (41419a05d)
- Change `engrenage typecheck` to fail when no environment is referenced (every `check` is false) (41419a05d)
- Change `createVitestConfig` to pass the `tests` tsconfig (the `tests.dist` one in build mode) as `test.typecheck.tsconfig`, so test type checks run on a solution base; the top-level `tsconfig` stays on the base for the package-name `paths` (8973f04a6)

### Patch Changes

- Change agent references to resolve package fragments with ESM conditions, so fragments a package exports only under `import` can be referenced (a51311ea0)
- Add `engrenage agents skills [add <name>]` to install shared agent skills for Claude Code and Codex, and keep them current on `engrenage sync agents` (e46d37000)
- Add the `issue-planning` skill and its Claude Code `planner` agent, which plan work as a tree of GitHub issues without implementing it (e46d37000)
- Add the `issue-implementation` skill and its Claude Code `worker` agent, pinned to Sonnet, which implement one planned issue as written (e46d37000)
- Add `model` to a skill's agent metadata (e46d37000)
- Change the `ci:check` script added by `engrenage init` to lint without the ESLint cache, so type-aware rules catch errors caused by changes in imported modules as CI does (8c60fcb25)
- Fix `engrenage sync --check` failing right after `engrenage init`: init now syncs once, and a single sync pass writes the build output directory (`/dist`) into the ignore files even when `tsconfig.json` does not exist yet (967c703d0)
- Change the selected sync targets to run in their declared order, with the tsconfig target first, instead of the order they were typed (967c703d0)
- Change the `debt-markers` agent rule to apply to all files and let agents mark debt they notice in files they only read, without searching for it (6e07fdfa1)
- Change the `implementation` agent instructions to allow only technical or required comments, forbidding comments that describe the code (6e07fdfa1)
- Change agents to try an alternative before changing repository-wide configuration, and to report each such change separately (6e07fdfa1)
- Change the `debt-markers` agent rule to define debt by its gap to the ideal code instead of a list of signs, and to treat any doubt as debt (6e07fdfa1)
- Change the `debugging` skill to look for and mark debt along its diagnosis path (11ffd6c47)
- Fix the `debugging`, `issue-implementation` and `issue-planning` skill descriptions contradicting their agents' "use proactively" (11ffd6c47)
- Change `config.tests.dist.tsconfig.path` to no longer fall back to the base tsconfig when `tsconfig.tests.dist.json` is missing: it is now `undefined`, and the build-mode Vitest config and `engrenage tsc:dist` fail naming the file and `engrenage sync` (346847bd3)
- Fix `engrenage eslint` adding `--cache` and `--cache-location` when `--no-cache` is passed (66f624134)
- Change the `implementation` agent instructions section to a condensed form without changing its rules (fa7d47b22)
- Fix `engrenage sync` rewriting JSON objects that already hold the synced value, which reformatted them and made `sync --check` fail on formatted files such as `tsconfig.json` paths (ea0e18d9d)
- Change the issue-planning and issue-implementation skills to read issue comments, and the debugging skill to pass `--repo <owner>/<repo>` when it reads issues (50df351ce)
- Change the files `engrenage sync` and `engrenage init` write to be formatted with the project's Prettier when it is installed, so synced output passes `prettier --check`; `sync --check` no longer reports format-only drift (cbc4a0129)
- Change `tsconfig.tests.dist.json` to hold only the fields that differ from `tsconfig.tests.json`, removing the `include`, `exclude`, `target`, `lib` and `types` it inherits unless the `tests.dist` tsconfig configures them (a725a3811)
- Fix the build failing with a solution base tsconfig: declarations build with the `src` tsconfig (4fd184618)

## 0.4.3

### Patch Changes

- Fix initialization before engrenage's TypeScript presets are installed (27212710d)
- Add missing esbuild and resolver build approvals to new and existing pnpm workspaces while preserving explicit choices (27212710d)
- Change the instructions to clarify that user questions invite explanation and comparison without implicitly requesting a change (1e7c7dcd8)
- Change the instructions to require explicit consent for instruction changes and distill requests into minimal, actionable rules with clarified intent (1e7c7dcd8)
- Add an offer of Istanbul coverage during init, adding the coverage script only when its provider is present (67c0ca572)
- Add an offer of a missing coverage script when re-running init with Istanbul installed (67c0ca572)
- Add optional shared backlog setup and migrate legacy Claude backlogs to `.ai/backlog/` (d9b284ddc)
- Add an indexed backlog template, scoped maintenance rules and brief shared agent guidance (d9b284ddc)
- Add a shared scratchpad with explicit backlog triage instructions and randomized kawaii placeholders (d9b284ddc)

## 0.4.2

### Patch Changes

- Remove too strict TypeScript rules (b2ff89541)

## 0.4.1

### Patch Changes

- Change the lint rules to allow object literal type assertions while still enforcing `as` syntax (1f093b4ea)
- Change the lint rules to allow standalone `void` statements to explicitly ignore promises (5440c22b1)
- Change formatting to allow small objects to remain inline while preserving existing multiline formatting (2cf7014da)
- Change formatting to wrap objects with three or more properties, nested objects, and sibling objects in arrays and argument lists when one requires multiline formatting (2cf7014da)
- Add recommended stylistic TypeScript ESLint rules (57212f721)
- Change tsdown declaration output to preserve defined global types from env.d.ts (7c9248f78)
- Remove legacy Claude hook command migration and the `legacyEditHookCommand` export (7dcba49fa)
- Add the recommended typed ESLint rules for code with type checking enabled (41c172a49)

## 0.4.0

### Minor Changes

- Change Claude commands to live under `engrenage agents claude`, migrating generated hook commands (2512af832)
- Add the selection of preferred agents during init, generating setup only for selected agents (2512af832)
- Add Codex instructions with a scoped rule mapping and patch formatting hooks (2512af832)
- Change the paths frontmatter of shared rule sources to be read without embedding it into instruction bodies (2512af832)

### Patch Changes

- Change `engrenage init` to separate reviewing missing setup from approving changes (a8583d1b3)
- Change `engrenage init` to ask before creating Vite, Vitest and tsdown configs or filling missing package fields (a8583d1b3)
- Add interactive agent rule selection and installation by name (42259eda5)
- Change initial agent sections to generate from ordered default metadata (42259eda5)
- Change automatic initialization to install only default rules (42259eda5)
- Change test files to allow constant conditions, void expressions as arguments and `await` member access (079d6d2f4)
- Remove `no-unsafe-member-access` and `unicorn/no-negation-in-equality-check` (079d6d2f4)
- Change the lint rules to allow empty object literals in type assertions (079d6d2f4)
- Change the lint rules to allow concise arrows returning simple arrays or literals asserted `as const` (079d6d2f4)
- Change `engrenage init` to set `publishConfig.access` to `public` when it creates a public scoped package (7c84ebcd9)
- Add the shared `agents/rules/changesets.md` agent rules fragment (7c84ebcd9)
- Add the rule requiring blank lines around let and const declarations except between declarations of the same kind (b349efabc)

## 0.3.0

### Minor Changes

- Change `define()` and `define.values` to accept any JSON-serializable value (including objects with `toJSON`, such as `Date` and `URL`) and fail clearly on values that cannot be serialized (75f8994ba)
- Remove the `GlobalValue` and `Globals` types (75f8994ba)
- Add standard fields such as `version`, `description`, `license`, `author`, `engines` and `files` to the `packageJson` passed to `define.values`, each validated when read (75f8994ba)
- Add the rules enforcing the `node:` protocol for Node.js builtin imports and dashed lowercase text encoding identifiers (`utf-8`) (da30bdbd3)
- Change the name of `auaust/func-style` to `auaust/prefer-function-declaration`, allowing function expressions assigned to a typed variable (406e89b17)
- Change the promise and async rules to be grouped under the `promises` conventions, reported as `auaust/<rule>` and toggleable per convention (3c60f6556)
- Add `await-thenable`, allowing promise aggregators to receive arrays that mix promises and other values (3c60f6556)

### Patch Changes

- Change the naming convention to allow `__DUNDER__` variables (e96c744b9)
- Add an autofix of naming convention reports, renaming the declaration and its references to camelCase or PascalCase, skipping exported declarations and names that would collide (5d2ea4cf3)
- Change `no-unused-vars` to allow unused parameters named `ignored…`, `unused…` or prefixed with `_` (fb0d06e26)
- Add `eslint:fix` and `eslint:suppress` commands, and have `engrenage init` add `typecheck`, `lint:check`, `lint:fix` and `lint:suppress` scripts, with `format` calling `engrenage prettier` (f42f4b848)
- Change the report of literals widened by their primitive, now the `auaust/no-redundant-types` convention, to cover only those written in the union itself, such as `"a" | string`, no longer through a referenced type, such as `Operator | string` (512d509f5)
- Change the unnecessary type parameter rule, now the `auaust/no-unnecessary-type-parameters` convention, to allow type parameters used only in a function's declared return type, such as `cast<Value>(target: unknown): Value | null`, which callers use to type the result; type parameters never used, or used only once elsewhere, are still reported (26cfbaae6)

## 0.2.0

### Minor Changes

- Change every `<bin dir>/<name>.ts` and `<bin dir>/<name>/index.ts` to build as the `<bin dir>/<name>` entry, from the `bin.dirs` of `engrenage.config.ts` (a054aa8b9)
- Remove the tsdown `bins` option (a054aa8b9)
- Add `engrenage claude hook edit`, which fixes, formats and lints the file a Claude Code edit touched and reports the remaining lint errors to the agent (2aa09e6d2)
- Add the hook to `.claude/settings.json` through `engrenage init` and the `claude` sync target, opted out with `agents.claudeSettings: false` (2aa09e6d2)
- Change the shared code-style rules to list only the lint conventions that are not fixed automatically (2aa09e6d2)
- Add `engrenage init` to set up a project, or add the pieces it is missing on later runs (3bcf5316e)
- Change `engrenage sync` to only update existing files; `init` creates them (3bcf5316e)
- Change sync to write all synced files at once and restore them when a write fails (3bcf5316e)
- Add a `define` config option whose `values` (a record, or a function of `packageJson` and `filesystem`) are serialized and passed as `define` to tsdown, Vite and Vitest (0f808a1b1)
- Add the `define(value, { exact, type, scope, description })` helper to type a global exactly, override its type, limit it to tests or builds or document its declaration (0f808a1b1)
- Add the `globals` sync target, writing `declare const` declarations into the `// @define` block of `typescript.envFile` (`env.d.ts` by default), disabled by `define.types: false` (0f808a1b1)
- Change `syncBlocks` to allow block markers without arguments (0f808a1b1)
- Add an `{ isTesting }` option to `createViteConfig` (0f808a1b1)
- Add an `info` severity to conventions, the built-in rule maps and the configs passed to `defineEslintConfig`; ESLint receives it as `warn` (fe09f618d)
- Add the display of rules declared `info` at info severity in VS Code, derived from the project's ESLint config by `engrenage sync` (fe09f618d)
- Change the `naming` and `noUnusedVariables` conventions and the DOM unicorn rules to `info` (fe09f618d)
- Add more unicorn rules for likely bugs, dead code, clearer APIs and early exits, leaving out those that conflict with the toolkit and primitive-kit helpers (fe09f618d)
- Add the `stylistic.numericSeparators` convention (fe09f618d)
- Change the `vscode` sync target and `syncVscodeFiles` to be asynchronous (fe09f618d)
- Change `engrenage init` to root at the working directory and start a package from an empty directory with `pnpm init --bare` (28a8bfab0)
- Change `engrenage init` to ask the project type first and use it as the default for the following questions; `--yes` takes every default (28a8bfab0)
- Add `engrenage init` questions for the package name and visibility, setting `version`, `license`, `private` and `author` when missing (28a8bfab0)
- Add `engrenage init` questions for the build tool (tsdown, Vite or none) and whether to test with Vitest, creating the matching config files (28a8bfab0)
- Add the creation of a missing `tsconfig.json` and, for libraries, `tsconfig.dist.json` to `engrenage init` (28a8bfab0)
- Add the standard scripts for the chosen tools instead of failing placeholder scripts (28a8bfab0)
- Change `packageJsonPath`, `tsconfigPath` and the other file locations to resolve through `config.filesystem` when read; a missing configured file now fails when read instead of when the config loads (28a8bfab0)
- Change tsconfig files inside the project to be read through `config.filesystem` (28a8bfab0)
- Change `defineViteConfig` to take options first, with a `test` layer, and set `resolve.tsconfigPaths` in `createViteConfig` (28a8bfab0)
- Add `createVitestLayer`; `createVitestConfig` now returns only the test overrides and `defineVitestConfig` builds on `defineViteConfig` (28a8bfab0)
- Change the `stylistic.paddingLines` convention to split into `paddedReturns`, `paddedMultilineDeclarations`, `paddedMultilineExpressions`, `paddedBlocks`, `imports.paddedImports` and `imports.paddedExports`, each reported under its own `auaust/*` rule (e9a6f43c4)
- Add blank-line padding around types, interfaces, functions, classes, enums, namespaces and block statements (e9a6f43c4)
- Add `bracedCases`, `paddedCases`, `unpaddedSwitches` and `groupedOverloads` stylistic conventions (e9a6f43c4)
- Add `directories.output` and `build.emptyOutDir` to `engrenage.config.ts`; the output directory still defaults to the tsconfig `outDir` and is emptied before each build by default (9932dfa4d)
- Change tsdown (`outDir`, `clean`), Vite (`build.outDir`, `build.emptyOutDir`) and the Vitest output guard to apply `directories.output` and `build.emptyOutDir` (9932dfa4d)
- Add "Typechecking..." or "Linting..." messages before `engrenage tsc`, `tsc:dist` and `eslint`, and "All good!" when they pass (9932dfa4d)
- Change `engrenage tsdown` to load `tsdown.config.ts` with tsx by default, adding `tsx` as an optional peer dependency that `engrenage init` installs with tsdown (9932dfa4d)
- Add the `auaust/prefer-return-void` stylistic convention: a non-function block holding only an expression statement and a bare `return` becomes `return void expression;` (5a9924b02)
- Add the `auaust/no-return-undefined` stylistic convention, fixing `return undefined;` into `return;` (5a9924b02)
- Add `no-useless-return` to the recommended rules (5a9924b02)
- Add `config.filesystem`, a cached view of the project files that reads lazily and writes everything on flush (254d62ca9)
- Change sync targets, `syncFiles`, `syncIgnoreFile` and `syncBarrels` to take the resolved config first and write through `config.filesystem` instead of returning results (254d62ca9)
- Change `config.packageJson` and `config.environment` to read through `config.filesystem`, so they follow pending writes (254d62ca9)
- Add `--vscode-settings` and `--vscode-extensions` to `engrenage sync`, and create a VS Code file when its `vscode` option is `true` (254d62ca9)
- Change the changesets sync to cover only `$schema`; `engrenage init` adds `@changesets/cli` and runs `changeset init` (254d62ca9)
- Add the `@auaust/engrenage/pnpm` entry; `engrenage init` creates a missing `pnpm-workspace.yaml` (254d62ca9)
- Add `@changesets/cli` as an optional peer dependency (254d62ca9)
- Add the `imports.noExternalNamespace` convention, reserving namespace imports and `export * as` re-exports for project modules (66a4c72f5)
- Change import sorting to put project namespace imports, then project default imports, into their own groups after the named project imports (66a4c72f5)
- Change wildcard re-exports to be grouped after the named ones (66a4c72f5)
- Change comments to partition import sorting, as they already do for exports (66a4c72f5)
- Change `import-x/no-named-as-default` to report as an error (66a4c72f5)
- Remove `performance.noValibotNamespace`, which `imports.noExternalNamespace` covers, and drop namespace imports from `performance.noZodNamespace` (66a4c72f5)
- Change imports to resolve against the project's own tsconfig instead of the one in the working directory (66a4c72f5)
- Change `defineViteConfig`, `defineVitestConfig` and `defineTsdownConfig` callbacks to receive the resolved config as their first argument, followed by the tool's own arguments (477a21274)
- Change the names of the ESLint convention scopes: `files.code`, `files.config`, `files.discovered`, `files.generated`, `files.test`, `files.source`, `files.bin`, `files.scripts`, `files.tests`, `files.code.published` and `files.code.private` select code files; `dir.source`, `dir.bin`, `dir.scripts`, `dir.tests`, `dir.published` and `dir.private` select every file in those directories (cdcb48b14)
- Change `packageJsonPropertyOrder` to move out of `@auaust/engrenage/eslint/constants`, compose from shared package.json field groups, and order `optionalDependencies` before `peerDependencies` and `inlinedDependencies` after them (cdcb48b14)
- Change `engrenage vitest`, `vitest:watch` and `vitest:dist` to run type tests by default; pass `--no-typecheck` to skip them (cdcb48b14)
- Add a start message and "All good!" to `engrenage vitest`, `vitest:dist`, `vitest:coverage`, `prettier:check` and `sync --check` (cdcb48b14)
- Change the standard `build` script to use `engrenage typecheck:dist` (cdcb48b14)
- Change block markers with an unknown directive or no arguments, and `@end` markers that close no block, to be rejected (cdcb48b14)
- Change! `engrenage.config.ts` to group by meaning instead of by kind, mirroring the groups on the resolved config: `code: { files, configFiles, discoveredFiles }`; `source: { dirs }`, `bin: { dirs }`, `scripts: { dirs }`, with `src`, `bin` and `scripts` as defaults; `test: { dirs, files, fixtureFiles, coverageDir }`; `build: { outDir, emptyOutDir }`; `codegen: { files }`; `typescript: { tsconfig, distTsconfig }`, `git: { gitignore }`, `prettier: { prettierignore }`; `agents: { instructionFiles, snippetsDir }` (a054aa8b9)
  - Migrate: move each key of `directories` and `files` into the `code`, `source`, `test`, `codegen`, `typescript`, `git`, `prettier` or `agents` group holding its replacement
- Remove `directories`, `files`, `tsconfigPath`, `distTsconfigPath`, `gitignorePath` and `prettierignorePath` from the resolved config (a054aa8b9)
- Change every input list, `presets` included, to accept a single string or an array (a054aa8b9)
- Change the names of the ESLint convention scopes to `code`, `config`, `discovered`, `testFiles`, `source`, `bin`, `scripts`, `tests`, `public` (source and bin) and `private` (tests and scripts) (a054aa8b9)
- Change `filesIn` to take one or more directories and globs and return every combination (a054aa8b9)
- Change every convention rule to be exposed as `auaust/<rule>`, named after the upstream rule it delegates to, with our options as defaults that projects override key by key; the upstream rule is turned off where the convention applies (6cdd03e0e)
- Change the names of the convention rules accordingly (`curly` becomes `auaust/curly`, `import-x/no-duplicates` becomes `auaust/no-duplicates`, `@stylistic/padded-blocks` becomes `auaust/unpadded-switches`, …), and the `rules` field of conventions to `delegates` and `severity` (6cdd03e0e)
- Change the `bracedCases` convention to `switches` (`unicorn/switch-case-braces`, `no-fallthrough` reporting unused fallthrough comments) and `noReturnUndefined` to `noUselessUndefined` (`unicorn/no-useless-undefined`) (6cdd03e0e)
- Add the `assignments`, `conditionals`, `exhaustiveSwitches`, `functionDeclarations`, `nameReplacements`, `naming`, `objects`, `typeChecks`, `typeStyle`, `voidPlacement` and `voidReturns` stylistic conventions, `comparisons.noTypeofUndefined`, `imports.noCommonjs` and `promises.returnAwait` (6cdd03e0e)
- Change `naming-convention` to report as a warning, shown as info in VS Code (6cdd03e0e)
- Change the `recommendedRules` constant to one constant per plugin: `coreRules`, `typescriptRules`, `typescriptTypeAwareRules`, `importRules`, `stylisticRules` and `unicornRules` (6cdd03e0e)
- Add `eslint-plugin-unicorn` and enable `unicorn/prefer-node-protocol` (6cdd03e0e)
- Add more correctness rules from ESLint, typescript-eslint (type-aware ones on published and private code) and import-x (6cdd03e0e)
- Add the recommended `eslint-plugin-package-json` validators (6cdd03e0e)
- Add the `typeAware` ESLint option to turn off every rule that needs type information (6cdd03e0e)

### Patch Changes

- Add the `globals.noMathStatics` convention, reporting the `Math` functions that `@auaust/toolkit/math` replaces (895ff77f1)
- Change `defineGlobalReplacement` to take the list of properties to report (895ff77f1)
- Add `auaust/quote-props`, enforcing consistent property quotes (all quoted or none, methods and shorthand left alone), and set Prettier's `quoteProps` to `preserve` (fe1f0484d)
- Change `auaust/object-shorthand` to keep quoted keys in long form while accepting quoted method shorthand (fe1f0484d)
- Add `auaust/consistent-generic-constructors`, preferring type arguments on the constructor (fe1f0484d)
- Change switch cases to be padded only once a case body spans several lines or the switch already uses blank lines (fe1f0484d)
- Change `delegateRule` to take its name and the upstream messages to ignore as options (fe1f0484d)
- Change `auaust/no-complex-concise-arrows` to allow template literal bodies (359529fbc)
- Change `auaust/no-runtime-typeof` to report only `typeof` comparisons (359529fbc)
- Add the `stylistic.preferConst` convention, configuring `prefer-const` with `destructuring: "all"` (359529fbc)
- Change `eslint` to a required peer dependency, since the `engrenage` CLI always loads it (3c0e7db30)
- Change the package.json property order to place `sideEffects` and tool configs such as `prettier` after scripts and dependencies (072869287)

## 0.1.1

### Patch Changes

- Fix TS2883 in consumer config files that emit declarations: `@auaust/engrenage/config` now re-exports `ConfigInput`, and `Config` and `ResolvedConfig` are interfaces, so their inferred types are named through public entries (58c32c3c6)
- Change the tsdown preset to enable `publint` and `attw` only when the project depends on `publint` and `@arethetypeswrong/core`, instead of failing at the pack step when they are not installed (43822b11a)

## 0.1.0

### Minor Changes

- Change `importOrder` to put `@auaust/*` imports in their own group, between the other packages and the project imports, with value imports before type-only imports; the autofix reorders existing imports (fc32d19cb)
- Add `syncBarrels`, filling `// @barrel <glob> <mode>` blocks, which replace `@reference` and `@registry`: the glob is relative to the barrel, or to the root with a leading `/`, and matches every module except the barrel itself and declaration files (d692c4678)
- Add the `@barrel` modes picking the re-export: `all` writes `export * from`, `named` writes `export { <file> } from` and `default` writes `export { default as <file> } from`; file names that are not identifiers, or that collide, fail (d692c4678)
- Add barrel discovery under `directories.source`, selecting barrels by directory (`src/eslint`) or, when unambiguous, by directory name (d692c4678)
- Change block fillers to receive every argument of their marker (d692c4678)
- Change! barrel blocks to require `@barrel` (d692c4678)
  - Migrate: replace each `// @reference <directory>` with `// @barrel /<directory>/*.ts all`
- Remove! `barrelModules` from `@auaust/engrenage/typescript/constants`; `barrelFiles` is now one glob matched in each source directory (d692c4678)
- Add `engrenage sync changesets` (`syncChangesetConfig` from `@auaust/engrenage/changesets`), writing the shared fields of `.changeset/config.json` when `@changesets/cli` is a dependency: `baseBranch`, `commit`, `format`, `updateInternalDependencies`, `access` from `publishConfig.access` (`restricted` by default), `$schema` pinned to the installed `@changesets/config` version, and `changelog`, which uses `@changesets/changelog-github` with `repo` derived from `package.json#repository` when that generator is installed and the repository is on GitHub; other fields, such as `ignore`, `fixed` and `linked`, stay as the project sets them (b35fddbf8)
- Add `PublishAccess` to the `@auaust/engrenage` exports (b35fddbf8)
- Remove! `emptyObjectFile` and `formattingOptions` from `@auaust/engrenage/vscode/constants` (b35fddbf8)
- Change `loadConfig` to find `engrenage.config.*` with c12's own lookup, so the config can also live in `.config/` (`.config/engrenage.ts` or `.config/engrenage.config.ts`), in any format c12 supports (0cc20635b)
- Change the config lookup to start in the given directory (`process.cwd()` by default) and walk up to the nearest `package.json`, so tools running from a subdirectory of the project find it; the project root is the directory holding the config, or the parent of `.config/` (0cc20635b)
- Change the defaults without a config to be rooted at the nearest `package.json` directory, or the starting directory when there is none (0cc20635b)
- Change! several config files in one directory to no longer fail: c12 picks the first in its order (0cc20635b)
- Change! the config of a parent directory to apply to its subdirectories, up to the nearest `package.json` (0cc20635b)
- Change `directories.source` to default to `["src", "bin", "scripts"]`, so conventions scoped to source directories and barrel discovery cover `bin/` and `scripts/` without configuration; missing directories are ignored, and a configured list still replaces the default (b35fddbf8)
- Add each domain's constants as an entry, so projects can reuse engrenage's defaults: `@auaust/engrenage/config/constants` (global config defaults such as `defaultCodeFiles`, `defaultSourceDirectories`, `defaultFixtureFiles`, `builtinGeneratedFiles`, and known file names), `@auaust/engrenage/eslint/constants`, `@auaust/engrenage/typescript/constants`, `@auaust/engrenage/agents/constants` and `@auaust/engrenage/prettier/constants` (`defaultOptions`, also the default export of `@auaust/engrenage/prettier`) (13381c814)
- Add `engrenage sync [targets…] [--check]`, which syncs every project file engrenage derives from the config: without targets it runs all of them, with `--check` it writes nothing, reports each outdated file and exits non-zero, and each changed file is reported as `created`, `synced` or `outdated`; the first targets are `agents` and `vscode` (97c8faf46)
- Add the `@auaust/engrenage/vscode` entry, exporting `syncVscodeFiles`, and `@auaust/engrenage/vscode/constants`, exporting the `integrations` it applies, each only when the project declares its package (97c8faf46)
- Add the `eslint` VS Code integration: ESLint fix on save, with the built-in organize and sort imports actions turned off, plus the ESLint extension recommendation (97c8faf46)
- Add the `prettier` VS Code integration: Prettier as the default formatter, format on save and `prettier.requireConfig`, plus the Prettier extension recommendation (97c8faf46)
- Add the `typescript` VS Code integration: `js/ts.tsdk.path` pointing to the workspace TypeScript, with the deprecated `typescript.tsdk` removed (97c8faf46)
- Add the VS Code sync, writing only these keys into `.vscode/settings.json` and appending missing recommendations to `.vscode/extensions.json`, comments and every other key staying as they are (97c8faf46)
- Add the `vscode.settings` and `vscode.extensions` config keys, deciding which files are synced: `true` syncs the file and creates it when missing, `false` ignores it, and the default syncs it only when it exists (97c8faf46)
- Remove! `engrenage agents sync` in favour of `engrenage sync agents` (97c8faf46)
- Change! `syncFiles` to take a list of `{ file, initial?, update }` entries instead of shared `files` and `update` options: a missing file is created from `initial`, and without `initial` it fails (97c8faf46)
- Change! `syncFiles`, `syncAgentFiles` and `syncBarrels` to return `{ file, status }` results instead of the outdated file paths; `FileSync`, `SyncResult`, `SyncResults` and `SyncStatus` are exported from `@auaust/engrenage` (97c8faf46)
- Change every entry to re-export all of its types, and the root entry every shared helper (491bbff9a)
- Add to `@auaust/engrenage` `validate` (valibot validation with errors naming the subject and each failing key) and the read-only list types `Directories`, `Files` and `Globs` (491bbff9a)
- Add `AuaustRules`, `PerfectionistRules` and `UnusedImportsRules` to `@auaust/engrenage/eslint` (491bbff9a)
- Add `Options` to `@auaust/engrenage/prettier` (491bbff9a)
- Add `BarrelMode` and `Tsconfig` to `@auaust/engrenage/typescript` (491bbff9a)
- Add `defineEslintConfig(options | (engrenage) => options, ...configs)` to `@auaust/engrenage/eslint`, which loads `engrenage.config.ts`, builds the AUAUST configuration from the global values (`directories.source`, `directories.test`, `files.code`, `files.test`, `files.fixtures`, `files.config`, `files.discovered`, `files.generated`, `files.gitignore`), appends the native ESLint configs, and resolves to the flat config array, so `eslint.config.ts` can export it directly (e70afad37)
- Add the `ignore` option of `defineEslintConfig`, toggling the ignores of the gitignore file, `files.generated`, `coverage/**`, the tsconfig `outDir` and `files.fixtures` under each test directory (`tests/**/fixtures/**` by default) (e70afad37)
- Add the `recommended` option of `defineEslintConfig`, toggling the ESLint and typescript-eslint presets with the AUAUST adjustments (e70afad37)
- Add the `globals`, `comparisons`, `stylistic`, `imports`, `promises` and `structure` options of `defineEslintConfig`: `false` turns the whole category off, and an object turns off single conventions (`{ comparisons: { noRuntimeTypeof: false } }`); unknown keys are rejected (e70afad37)
- Change each restriction to its own rule under the `auaust/` namespace (`auaust/no-runtime-typeof`, `auaust/no-array-is-array`, `auaust/no-object-statics`, `auaust/no-is-null`, `auaust/no-is-undefined`, `auaust/no-loose-undefined`, `auaust/no-complex-concise-arrows`, `auaust/no-dynamic-import`, `auaust/no-misplaced-tests`), typed in `Rules`: scoping one off is a native config (`{ files: ["src/utils/is*.ts"], rules: { "auaust/no-runtime-typeof": "off" } }`) (e70afad37)
- Fix the project's own `no-restricted-syntax` and `no-restricted-properties` replacing engrenage's restrictions (e70afad37)
- Change `Array.isArray` to be reported also when destructured or accessed with brackets (e70afad37)
- Change `ConfigInput` to accept callback arguments (e70afad37)
- Change validation errors from a union to name the failing nested key (e70afad37)
- Change! `createEslintConfig` to take `(config: ResolvedConfig, options?: Options)` instead of `Conventions`, removing the `Conventions` type (e70afad37)
- Remove! `createBaseRules`, `createImportRules`, `createStylisticRules`, `createRestrictedSyntaxRules` and `createPromiseRules` (e70afad37)
  - Migrate: use `defineEslintConfig` options
- Change! `filesIn(directory, codeFiles)` to take the code files glob (e70afad37)
- Change! restriction reports and `eslint-disable` comments to use the `auaust/…` rule IDs instead of `no-restricted-syntax` and `no-restricted-properties` (e70afad37)
- Change! `syncBlocks(content, syntax, fillers)` to take a record of fillers keyed by directive instead of one fill function (e70afad37)
- Remove! `restrictImports`, `restrictProperties`, `restrictSyntax` and the `ImportPattern`, `RestrictedProperty` and `SyntaxRestriction` types: each restriction is its own `auaust/*` rule, and `Rules` types the options of `no-restricted-imports`, `no-restricted-properties` and `no-restricted-syntax` (e70afad37)
- Change `createTsdownConfig` to build ES modules only: it sets `format: "esm"` and resolves bundled dependencies through their `module` field before `main` (b35fddbf8)
- Change! the build to fail on a `package.json` without `"type": "module"` (b35fddbf8)
- Change `files.fixtures` to be matched inside each test directory, the resolved `config.files.fixtures` listing the resulting root-relative globs (`tests/**/fixtures/**` by default), which ESLint ignores and Vitest excludes (b35fddbf8)
- Change! Vitest to no longer exclude fixture directories outside the test directories (b35fddbf8)
- Change! `config.files.fixtures` to a list of globs instead of a single glob (b35fddbf8)
- Change! `filesIn` to move from `@auaust/engrenage/eslint` to the root entry (b35fddbf8)
- Change tsdown entries to skip tsconfig path aliases that are neither the package name nor one of its subpaths (`~/*`, `@/*`, `$lib/*`) instead of failing, so projects with internal aliases can build; those aliases keep resolving from the tsconfig in TypeScript, tsdown and Vitest, and the package's own aliases are still validated (0cc20635b)
- Add `directories.coverage` (default `coverage`), setting the coverage directory: Vitest writes its reports there, ESLint ignores it, and the `project` ignore preset lists it in `.gitignore` and `.prettierignore` (b35fddbf8)
- Change file names shared across tools, package names and the `package.json` types (`PackageType`) to live in the root constants (b35fddbf8)
- Change! `@auaust/engrenage/config/constants` to drop `coverageDirectory` (now `defaultCoverageDirectory`), `configFileName`, `packageFile` and the `default…File` names of `tsconfig.json`, `tsconfig.dist.json`, `.gitignore` and `.prettierignore`, which move to the root constants as `engrenageConfigFile`, `packageFile`, `tsconfigFile`, `distTsconfigFile`, `gitignoreFile` and `prettierignoreFile` (b35fddbf8)
- Change! the name of the root constant `changesets` to `changesetsCli` (b35fddbf8)
- Remove! `coverageIgnores` from `@auaust/engrenage/git/constants`, and the coverage directory from the `defaults` ignore preset (b35fddbf8)
- Add the `gitignore` and `prettierignore` targets to `engrenage sync`, which fill `# @ignore <preset>` blocks in `.gitignore` and `.prettierignore`: a block runs until the next marker, so consecutive presets share one `# @end`; lines outside the blocks stay as they are, a file without markers is left untouched, and an unknown preset fails with an error naming the marker and the file (be428e8d2)
- Add the ignore presets, each writing one or more titled groups under a `# <Title>` comment, separated by blank lines: in both files, a `defaults` preset with their fixed groups and a `project` preset with the groups inferred from the config (be428e8d2)
- Add the `.gitignore` `defaults` preset: `JavaScript` (`node_modules`, pnp and pnpm store files, `*.tgz`, `*.tsbuildinfo`, `.eslintcache`, npm and pnpm debug logs), `Package locks` (the lockfiles of other package managers, never `pnpm-lock.yaml`), `Operating systems` (macOS and Windows metadata files), `Environment` (`.env` and `.env.*`, except `.env.example`), `Logs` (`/logs`, `*.log`) and `Editors` (JetBrains, Fleet, Nova, Sublime Text, Vim swap and Visual Studio files; `.vscode` stays project-owned, since the `vscode` target syncs files there), each group also its own preset: `javascript`, `lockfiles`, `os`, `env`, `logs`, `editors` (be428e8d2)
- Add the `.gitignore` `project` preset: `Output` (the tsconfig `outDir`) and `Coverage`, anchored to the root (be428e8d2)
- Add the `.prettierignore` `defaults` preset: `Package locks` (the `.gitignore` group plus `pnpm-lock.yaml`) and `ESLint suppressions` (be428e8d2)
- Add the `.prettierignore` `project` preset: the same `Output` and `Coverage` groups as `.gitignore`, `Changelog` when the project depends on `@changesets/cli`, and `Codegen` with `files.generated` anchored to the root (be428e8d2)
- Add the `@auaust/engrenage/git` entry, exporting `syncGitignoreFile`, and `@auaust/engrenage/git/constants`, exporting its groups; `@auaust/engrenage/prettier` exports `syncPrettierignoreFile`, and `@auaust/engrenage/prettier/constants` its groups, which extend the git ones (be428e8d2)
- Add the shared `syncIgnoreFile` with its `IgnorePresets` and `GlobGroup` types to the `@auaust/engrenage` exports (be428e8d2)
- Add the `files.prettierignore` config key (default `.prettierignore`), pointing to the Prettier ignore file (be428e8d2)
- Add `directories.output` to the resolved config: the tsconfig `outDir` when it lies inside the project root (be428e8d2)
- Change `files.generated` to hold only the configured globs: ESLint adds `coverage/**` and `directories.output` to its ignores itself, so linting ignores the same files as before (be428e8d2)
- Add the `importOrder`, `exportOrder` and `noUnused` conventions to the ESLint `imports` category, all autofixable (ee88308e3)
- Add the `importOrder` convention (eslint-plugin-perfectionist), grouping imports by source, separated by blank lines: side-effect imports, Node builtins, packages, then project imports (subpath `#…`, internal and relative); within each group, value imports come before type-only imports, and paths are sorted naturally; inside braces, values come before types (ee88308e3)
- Add the `exportOrder` convention, sorting exports naturally with values before types; comments split exports into separate sections that are sorted independently, so generated blocks stay intact (ee88308e3)
- Add the `noUnused` convention (eslint-plugin-unused-imports), removing unused imports (ee88308e3)
- Change `support codegen barrels` to write re-exports in the same natural order (ee88308e3)
- Change `importOrder` to read the project tsconfig, so imports through any path alias (`$lib/…`, `§/…`) sort with the project imports instead of the packages; imports are classified with TypeScript's module resolution (0cc20635b)
- Change `Convention.rules` and the `rules` of `defineConvention` to accept a function of the resolved config, for rule options that depend on the project (0cc20635b)
- Add `@auaust/engrenage/agents/rules/prefer-toolkit.md`, a shared agent rule covering the `@auaust/toolkit` conventions: object helpers instead of `Object.*`, `isArray`, `isNull`/`isUndefined` only as callbacks, subpath entries, `is<Type>` helpers, and preferring toolkit when primitive-kit provides the same helper (9c597431b)
- Add `@auaust/engrenage/agents/rules/prefer-primitive-kit.md`, a shared agent rule covering the `@auaust/primitive-kit` conventions: subpath entries, and helpers over native methods with an equivalent; a project that depends on a library references its rule from `.claude/rules/`, so the rule is either present and strict or absent (9c597431b)
- Remove! the toolkit and primitive-kit guidance from `code-style.md` and the `auaust-libraries` section (9c597431b)
  - Migrate: in a project using these libraries, reference the new rules to keep that guidance
- Add the `library.json` and `library.dist.json` tsconfig presets: `library.json` extends `base.json` and places `outDir` and `rootDir` in the consuming project; `library.dist.json` type-checks `tests/**/*.ts` and every `env.d.ts` against the built package, extended after the project's own tsconfig (`"extends": ["./tsconfig.json", "@auaust/engrenage/tsconfig/library.dist.json"]`) (7e49ec9f1)
- Change! `base.json` to set `declaration: false`, so running `tsc` directly no longer writes `.d.ts` files next to sources (7e49ec9f1)
  - Migrate: enable declarations in build tools that generate them (for tsdown: `dts: { compilerOptions: { declaration: true } }`)
- Add `engrenage sync workflows` (`syncWorkflowFiles` from the new `@auaust/engrenage/github` entry), writing the GitHub Actions workflows of a workflow set into `.github/workflows/`, each file starting with a generated header and overwritten as a whole; a project uses the set named after one of its presets, provided it declares the set's required packages (426e165bf)
- Add the `github.workflows` config key, picking a set explicitly or turning the workflows off with `false`; `@auaust/engrenage/github/constants` exports `workflowSets`, and the templates ship as `@auaust/engrenage/github/workflows/<set>/*.yml` (426e165bf)
- Add the `library` workflow set, needing `@changesets/cli` and the `ci:check`, `ci:test`, `ci:build` and `ci:publish` scripts; sync fails when `package.json` does not declare one of them (426e165bf)
- Add `ci.yml`, running on pull requests and on pushes to branches other than `main`: it installs with `--frozen-lockfile`, then runs `ci:check`, `ci:test` and `ci:build` as separate steps (426e165bf)
- Add `publish.yml`, running on pushes to `main`: it runs the same steps, then `changesets/action` with `ci:publish`, and declares `id-token`, `contents` and `pull-requests: write` (426e165bf)
- Add the workflows' Node setup with `node-version-file: package.json`, so the project declares its CI Node version in `devEngines.runtime` (or `engines.node`), pnpm coming from `devEngines.packageManager` (426e165bf)
- Add `scripts` to `PackageJson` (426e165bf)
- Add reports of `*.test.*` and `*.spec.*` TypeScript files outside the test directories in `createEslintConfig` and `createRestrictedSyntaxRules`, which now accepts `testDirectories` (default `["tests"]`), and the `testFiles`, `testDirectories` and `misplacedTestRestriction` configuration values to the `@auaust/engrenage/eslint` exports (e73fecead)
- Change native configs passed to `defineTsdownConfig` and `defineEslintConfig` to accept callbacks, like those of `defineViteConfig` and `defineVitestConfig`: `(inlineConfig, context, engrenage) => config` for tsdown and `(engrenage) => config` for ESLint, sync or async; a callback returning nothing adds no config (fc32d19cb)
- Add the `noLooseEqual` convention to the ESLint `comparisons` category: strict equality is required except for `== null`, `typeof` comparisons and comparisons between two literals (`eqeqeq: ["error", "smart"]`) (ee88308e3)
- Add the `imports.noUnusedVariables` convention, reporting unused local variables, functions and types as warnings (`unused-imports/no-unused-vars`), so imports only they use can be removed too; the VS Code sync shows them as info through `eslint.rules.customizations`; turn it off with `imports: { noUnusedVariables: false }` (ae8551214)
- Add the linting of every `package.json` with eslint-plugin-package-json: top-level keys follow the sort-package-json order (`package-json/order-properties`), and `config`, `dependencies`, `devDependencies`, `optionalDependencies`, `overrides`, `peerDependencies`, `peerDependenciesMeta` and `scripts` are sorted (`package-json/sort-collections`); `exports` keeps its order, since tsdown generates it; both rules are autofixable and typed in `Rules`, and the `packageJson: false` option turns them off (fc32d19cb)
- Change `package-json/order-properties` to follow the sort-package-json order with `bin` and `scripts` moved right after `type`, and `inlinedDependencies` right after `devDependencies` (ae8551214)
- Fix `sort-collections` listing the misspelled `inlineDependencies` instead of sorting `inlinedDependencies` (ae8551214)
- Add the `@auaust/engrenage/config` entry and its `engrenage.config.ts` project file, which holds globally relevant values: `directories` (`source`, `test`), `files` (`code`, `test`, `fixtures`, `config`, `discovered`, `generated`, `gitignore`, `tsconfig`) and `agents` (`instructionFiles`, `snippetsDirectory`) (cacf66f6c)
- Add `defineConfig`, typing the file and accepting either the config object or a callback returning it, sync or async, that input shape being exported as `ConfigInput<Data>` from `@auaust/engrenage` for every `define…Config` to share (cacf66f6c)
- Add `loadConfig(cwd?)`, looking for `engrenage.config.*` in the current directory only (no upward search, no `.config/` directory), warning once and falling back to defaults when it is missing, and rejecting unknown keys with an error naming the file and each key path (cacf66f6c)
- Add the location of project files by `loadConfig`, which reads no project file besides `engrenage.config.*`: it validates it and locates `package.json`, `files.tsconfig` (`tsconfig.json` by default) and `files.gitignore` (`.gitignore` by default); a configured file that does not exist fails, even under its default name, and a missing default file resolves to `undefined` (cacf66f6c)
- Add the resolved config, holding `root`, `raw` (the validated config as written, without defaults), the absolute `packageJsonPath`, `tsconfigPath` and `gitignorePath`, and `resolve()`, which resolves a path against the root and rejects paths escaping it (cacf66f6c)
- Add lazy, memoized getters for everything else in the resolved config, so a file is only read when a value needs it: `directories`, `files` and `agents` merge the defaults with the config, `files.generated` defaulting to an empty list (cacf66f6c)
- Add the `packageJson` (`manifest`, `name`, `imports`) and `tsconfig` (`compilerOptions` with `extends` and `${configDir}` resolved by TypeScript, root-relative `outDir`, `paths`) strict accessors, failing when the file or the field is missing, mirrored under `optional` by accessors returning `undefined` instead; invalid values fail in both (cacf66f6c)
- Add `PackageJson` and `Accessors` to the `@auaust/engrenage/config` exports, and `Tsconfig` to the `@auaust/engrenage/typescript` exports (cacf66f6c)
- Add `c12` and `valibot` as runtime dependencies (cacf66f6c)
- Change `engrenage agents sync` to read `agents.instructionFiles` from the config (cacf66f6c)
- Change a bare agent reference to resolve first inside `agents.snippetsDirectory` when the file exists there, then as a package specifier; an unresolved reference fails, naming the reference and the file (cacf66f6c)
- Add `resolveAgentReference` to the `@auaust/engrenage/agents` exports (cacf66f6c)
- Remove! `--root` from `engrenage agents sync` (cacf66f6c)
  - Migrate: run it from the project root
- Change! `syncAgentFiles` to take `{ config, check }`, where `config` comes from `loadConfig`, instead of `{ root, check }` (cacf66f6c)
- Remove! `baseRules`, `importRules`, `promiseRules`, `stylisticRules`, `syntaxRestrictions`, `sourceSyntaxRestrictions`, `restrictedProperties`, `misplacedTestRestriction`, `testDirectories`, `testFiles`, `toolConfigFiles` and `typescriptFiles` from the `@auaust/engrenage/eslint` exports: the global values are now the defaults of `directories.test`, `files.test`, `files.config` and `files.code` (cacf66f6c)
- Remove! `agentFiles` (now the default of `agents.instructionFiles`) and `markdownBlocks` from the `@auaust/engrenage/agents` exports (cacf66f6c)
- Remove! `barrelFiles` and `typescriptBlocks` from the `@auaust/engrenage/typescript` exports (cacf66f6c)
- Remove! the `prettierOptions` named export from `@auaust/engrenage/prettier` (cacf66f6c)
  - Migrate: use its default export
- Remove! `resolvePath`, now an internal helper, and `resolveReference` from the `@auaust/engrenage` exports (cacf66f6c)
  - Migrate: replace `resolveReference` with `resolveAgentReference` from `@auaust/engrenage/agents`
- Change! the shipped data files to move from `config/` to `data/` in the package; the public paths `@auaust/engrenage/tsconfig/*.json` and `@auaust/engrenage/agents/{rules,sections}/*.md` are unchanged (cacf66f6c)
- Add `environment` to the resolved config, a lazy view of the packages the project declares: `config.environment.hasDependency(name)` is true for every package listed in the `dependencies`, `devDependencies`, `peerDependencies` or `optionalDependencies` of `package.json`, and for the package's own name, and always false without a `package.json` (e56930922)
- Add the `packageJson.dependencies` accessor, listing those package names; an invalid dependency field fails with the field name (e56930922)
- Add `Environment` to the `@auaust/engrenage/config` exports, and `PackageNames` to the `@auaust/engrenage` exports (e56930922)
- Add `requires` to ESLint conventions, a list of package names: such a convention is on by default only when the environment has every one of them, on top of its presets, and ESLint options still turn it on or off individually or by category (e56930922)
- Change! `noObjectStatics`, `noArrayIsArray`, `noIsNull`, `noIsUndefined` and `noToolkitRoot` to require `@auaust/toolkit`, so a project that does not declare it no longer gets them unless its options enable them explicitly (e56930922)
- Change! `noPrimitiveKitRoot` to require `@auaust/primitive-kit` (e56930922)
- Change! `noValibotNamespace` to require `valibot` (e56930922)
- Change! `noZodClassic` and `noZodNamespace` to require `zod` (e56930922)
- Add `presets` to `engrenage.config.ts`, a list of built-in preset names (for now only `"library"`), resolved as `config.presets` (default `[]`); the names live in `presets` from `@auaust/engrenage/config/constants`, and `Preset` and `Presets` are exported from `@auaust/engrenage/config` (a8cb7e0ee)
- Add the presets that enable an ESLint convention to the convention: such a convention is on by default only when one of its presets is active, and ESLint options still turn it on or off individually or by category (a8cb7e0ee)
- Add the `performance` ESLint category, holding conventions enabled by the `library` preset in source directories: `noToolkitRoot` and `noPrimitiveKitRoot` report root imports of `@auaust/toolkit` and `@auaust/primitive-kit` in favor of their subpath entries, `noValibotNamespace` reports `import * as v from "valibot"`, `noZodClassic` reports imports of `zod` in favor of `zod/mini`, and `noZodNamespace` reports namespace, default and `z` imports from `zod/mini` in favor of named imports (a8cb7e0ee)
- Remove! `readSubpathImports` from the `@auaust/engrenage/typescript` exports (d8c34cfc3)
  - Migrate: read `config.packageJson.imports` from `loadConfig` instead
- Change! `syncBarrels` to take `{ config, barrels, check }`, where `config` comes from `loadConfig`, instead of `{ root, barrels, check }` (d8c34cfc3)
- Change list inputs engrenage never mutates to be typed read-only: the native configs of the definers, `syncBarrels` barrels, `createTsdownEntries` path aliases and the tsdown `bundle` option; `ScopeReferences` and `PathAliases` name the read-only lists of `ScopeReference` and `PathAlias`, and `resolvePathAliases` returns `PathAliases` (b35fddbf8)
- Remove! `createViteAliases` and the `Alias` type from `@auaust/engrenage/vite`: Vitest resolves sources through Vite's `resolve.tsconfigPaths` (b35fddbf8)
- Remove! `alias` from `PathAlias`, keeping the `name` and `path` tsdown entries need (b35fddbf8)
- Change! `createVitestConfig` to set `test.isolate: false`, so test files share workers instead of each starting its own, and `test.restoreMocks: true`, so spies and mocks are restored after each test instead of leaking into the next files (a55620dc3)
  - Migrate: in tests relying on a fresh module state per file, or on a mock surviving past the test that created it, restore that state, or opt back in with `test.isolate: true` or `test.restoreMocks: false` through a native config passed to `defineVitestConfig`
- Remove the `engrenage codegen barrels` command from the published CLI: it only served this package's own sources and now runs as an internal command; `syncBarrels` stays exported from `@auaust/engrenage/typescript` (eb5f20a3c)
- Add tool proxy commands that run each tool with the flags the engrenage setup implies, resolving the tool from the project (an optional peer dependency) and failing with the package to install when it is missing; the tool's exit code or signal becomes engrenage's (65a9c7b2f)
- Add the passing of further arguments to the proxied tool, `--help` included: each proxy only adds the flags you did not give, so `engrenage prettier --check` checks instead of writing, `engrenage tsc -p other.json` keeps your project, and options after `--` are left alone (65a9c7b2f)
- Add the `tsc` (`typecheck`) and `tsc:dist` proxies, running `tsc --noEmit --project <files.tsconfig>` and `tsc --noEmit --project <files.distTsconfig>` (65a9c7b2f)
- Add the `vitest`, `vitest:watch`, `vitest:coverage` and `vitest:dist` proxies, running `vitest run --typecheck`, `vitest watch --typecheck`, `vitest run --coverage` and `vitest run --typecheck --mode build`, which tests the built output (65a9c7b2f)
- Add the `tsdown`, `vite` and `eslint` proxies, running `tsdown`, `vite` and `eslint --cache --cache-location node_modules/.cache/eslint` (65a9c7b2f)
- Add the `prettier`, `prettier:check` and `prettier:all` proxies, running `prettier --write --ignore-unknown` unless a mode is given, `prettier --check --ignore-unknown`, dropping `--write`, and `prettier --write --ignore-unknown <root>` (65a9c7b2f)
- Add the manifest's `bin` field to the `PackageJson` model (65a9c7b2f)
- Change! the tsconfig presets to move from `@auaust/engrenage/typescript/presets/*.json` to `@auaust/engrenage/tsconfig/*.json` (for example `@auaust/engrenage/tsconfig/base.json`); `@auaust/engrenage/typescript` now holds only TypeScript helpers (5db58e018)
- Add the `@auaust/engrenage/tsdown` entry: `defineTsdownConfig(options | (inlineConfig, context, engrenage) => options, ...configs)` loads `engrenage.config.ts` and returns a tsdown config function, so `tsdown.config.ts` can export it directly (6fa23b4a8)
- Add the shared AUAUST library build `defineTsdownConfig` builds from the resolved config: one entry per tsconfig `paths` alias (`createTsdownEntries`), `outDir` and `tsconfig` from `files.tsconfig`, declarations and source maps, generated `exports`, publint, attw (`node16` profile, `attwOptions` in `@auaust/engrenage/tsdown/constants`), and `failOnWarn` and `minify` in CI (6fa23b4a8)
- Add the CI check failing the build when it changes `package.json`, so stale exports cannot be published (6fa23b4a8)
- Add the merging of native configs last with tsdown's `mergeConfig` (objects merge, arrays concatenate) (6fa23b4a8)
- Add the `bins` option of `defineTsdownConfig`: extra entries (`{ "bin/engrenage": "bin/engrenage/index.ts" }`), excluded from `exports`; a bin that shadows a package entry fails (6fa23b4a8)
- Add the `customExports` option of `defineTsdownConfig`: file exports added to the generated `exports` (`{ "./tsconfig/*.json": "./data/tsconfig/*.json" }`) (6fa23b4a8)
- Add the `bundle` option of `defineTsdownConfig`: the only dependencies allowed in the bundle, none by default (6fa23b4a8)
- Add `createTsdownConfig(config, { ci }, options?)`, building the same config without loading it, and the `InlineConfig` and `ConfigContext` types, naming tsdown's config function arguments (6fa23b4a8)
- Change `tsdown` to an optional peer dependency (6fa23b4a8)
- Change `Rules` to be typed from the schemas of ESLint core and every plugin the shipped configuration registers (`@typescript-eslint`, `import-x`, `@stylistic`), so rule names autocomplete and rule options are checked; each source is also exported on its own (`CoreRules`, `TypescriptEslintRules`, `ImportXRules`, `StylisticRules`), projects using other plugins can type their rules by augmenting `Rules` from `@auaust/engrenage/eslint`, and unknown rule names remain accepted (0bd357a5d)
- Add `defineViteConfig` to `@auaust/engrenage/vite` and the `@auaust/engrenage/vitest` entry (c2f9985a8)
- Add `defineViteConfig(...configs)`, loading `engrenage.config.ts` and returning a Vite config function: each native config is an object or a `(env, engrenage) => config` callback, merged in order with Vite's `mergeConfig` over the project defaults from `createViteConfig(config)`: `root`, `tsconfig` from `files.tsconfig`, and `build.outDir` from the tsconfig `outDir` (c2f9985a8)
- Add `defineVitestConfig(options?, ...configs)`, doing the same on top of the Vite defaults, with options given as an object or a `(env, engrenage) => options` callback, so it works in `vitest.config.ts` and `vite.config.ts` alike (c2f9985a8)
- Add the `--mode build` Vitest mode, testing the build output with the dist tsconfig and no aliases, any other mode testing sources: imports resolve through the tsconfig `paths` (Vite's `resolve.tsconfigPaths`), and a resolve guard fails when an import of the package itself resolves into `outDir`, comparing real paths so symlinked projects are guarded too (disable it with `{ guardOutDir: false }`) (c2f9985a8)
- Add the passing of the chosen tsconfig to Vite and to `test.typecheck` in both modes, which exclude `files.fixtures` from the tests and default the coverage provider to `istanbul`, which consumers install only to run coverage (c2f9985a8)
- Add `createVitestConfig(config, env, options?)` and `createOutDirGuard`, building the same pieces without loading the config, and `buildMode` in `@auaust/engrenage/vitest/constants` (c2f9985a8)
- Add `files.distTsconfig` to the root config: without it, `tsconfig.dist.json` is used when present, else the tsconfig; a configured file that does not exist fails, and the resolved config exposes it as `distTsconfigPath` (c2f9985a8)
- Change `vitest` to an optional peer dependency (c2f9985a8)

### Patch Changes

- Fix `loadConfig` caching the error of a failed load instead of retrying it (d692c4678)
- Fix a tsconfig that matches no file yet losing its compiler options (d692c4678)
- Change subpath imports with conditional targets to resolve through their `default` condition, and targets with several `*` to fail instead of being skipped (d692c4678)
- Change path aliases outside the package name, and wildcard aliases without exactly one `*` on each side, to fail with a message instead of producing broken tsdown entries, and targets to match only files (d692c4678)
- Fix a tsconfig `outDir` outside the project root breaking the resolved config: `tsconfig.outDir` stays relative to the root (`../build`) and is left out of ignored files (0cc20635b)
- Change an `outDir` equal to the root to fail, naming the tsconfig (0cc20635b)

## 0.0.1

### Patch Changes

- Add the initial release of shared tooling configuration for AUAUST projects (60a24eb43)
- Add an ESLint flat config builder with AUAUST base, import, stylistic, promise and restricted-syntax rules (60a24eb43)
- Add a Prettier config, usable directly as the `prettier` key or extended through a builder (60a24eb43)
- Add a base tsconfig preset (`@auaust/engrenage/typescript/presets/base.json`) (60a24eb43)
- Add the conversion of tsconfig `paths` into Vite aliases (60a24eb43)
- Add shared AGENTS.md sections and `.claude/rules` files, kept up to date in consuming projects through `@reference` blocks (60a24eb43)
- Add the `engrenage` CLI: `agents sync` syncs agent instruction files, `codegen barrels` generates `index.ts` barrels; both support `--check` for CI (60a24eb43)
