---
"@auaust/engrenage": minor
---

- Remove! the declarers, run context, `CommandUsageError`, `runProgram` and command types of `future/nexus/cli`, now in `@auaust/extendo`
  Migrate:
  1. Run `pnpm add @auaust/extendo`.
  2. Import them from `@auaust/extendo`.
  3. Import `RunSettings` from `@auaust/extendo/engine`.
- Remove! `launch`, `ProgramLaunch` and `directorySource` from `future/nexus/cli`
  Migrate: Import `launch` and `ProgramLaunch` from `@auaust/extendo/launch`, `directorySource` from `@auaust/extendo/discovery`; pass the result of `directorySource` among `subcommands` without calling it.
- Remove! the report entry constructors, `styled`, `createReporter`, `densePrinter`, `renderDenseEntry`, `readReportText` and the report types from `future/nexus/cli`
  Migrate: Import them from `@auaust/extendo/reports`.
- Remove! `detectPrinter`, `nexusScenarios`, `nexusDetectors` and their types from `future/nexus/cli`
  Migrate: Import them from `@auaust/extendo/scenarios`, `nexusScenarios` as `defaultScenarios` and `nexusDetectors` as `defaultDetectors`.
- Remove! the `CommandLoader` and `LayerLoader` types from `future/nexus/cli`
  Migrate: Type a source of commands `Source<CommandEntry | CommandSource>` and a lazy value `Lazy<T, [path: CommandPath]>`, from `@auaust/extendo`; replace a loader's `label` property with `commandSource({ label, commands })`.
- Remove! the `future/nexus/cli/constants` entry
  Migrate: Import `phaseSeparator` from `@auaust/extendo/engine`; the other constants have no replacement.
- Remove! the `Reporter`, `ReportingContext` and `ReportData` types from `extensions`
  Migrate: Import them from `@auaust/extendo/reports`.
- Change! the loaders of options, choices and help texts to return the value instead of a function returning it
  Migrate: Replace `() => import("./options.ts")`, whose export is a function, with `async (path) => { const { list } = await import("./options.ts"); return list(path); }`.
- Change! a lazily loaded module to be read by its default export alone
  Migrate: Give the module a default export, or select the export by name in the loader: `const { greet } = await import("./greet.ts"); return greet;`.
- Change! the options a command loads to reach its action or `parse` in the options record, which replaces the `options` of the invocation `parse` receives last
  Migrate: Read them from the options record; where `parse` spreads its remaining keys, name the ones to keep.
- Change! `consider`, `plumbing` and `help.after` on commands, mounts and `directorySource` to annotations
  Migrate: Replace the fields with `annotations: [helpNotes({ consider, plumbing, after })]`, importing `helpNotes` from `@auaust/extendo/help` and keeping the fields given.
- Change! `chainable: false` on `command` to an annotation
  Migrate: Replace it with `annotations: [chainNotes({ chainable: false })]`, importing `chainNotes` from `@auaust/extendo/chain`.
- Change! a program's version from a field of its root command to an extension of its run
  Migrate: Remove `version` from the root `command` and pass `extensions: [...defaultExtensions, version("1.2.3")]` to the run, from `@auaust/extendo/extensions` and `@auaust/extendo/version`.
- Change! `program` to take its `root` alone, the run taking its scenarios and detectors
  Migrate: Pass the run `output: scenarioOutput({ scenarios, detectors })`, importing `scenarioOutput` from `@auaust/extendo/scenarios`, in `runProgram` or what `launch` loads.
- Remove! `printers` on commands
  Migrate: Give the run's `scenarioOutput` the printers instead.
- Change! `runProgram` to take the arguments as its `argv` setting instead of its second parameter
  Migrate: Replace `runProgram(program, argv, settings)` with `runProgram(program, { argv, ...settings })`.
- Change! a failed run to set exit code 1 before calling `onError`
  Migrate: In an `onError` that lets the run succeed, set `process.exitCode` back to `undefined`.
- Change! the `toolsNexus` export of `builtins` to `toolsExtendo`, its extension named `tools/extendo`
  Migrate: Rename each reference to either.
- Change an aborted run to exit with code 130
- Change `--version` to be accepted after any command, and `help --help` to describe the `help` command
- Change an unknown option close to `--next` to suggest it
- Fix scripts resolving another copy of the program tooling under `engrenage run`: they read the run context and their usage errors print without a stack hint
