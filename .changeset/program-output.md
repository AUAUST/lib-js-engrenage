---
"@auaust/engrenage": minor
---

- Add `scenarioOutput` and the `Output` and `OpenOutput` types to `future/nexus/cli`: where a run prints, loading the default scenarios only when a run is given none
- Add `listPrograms`, `resolveInvocation`, `splitInvocations`, `reportCommandError`, `isDebugEnvironment`, `toDebugVariable`, `toOptionKey`, `createConsoleReporter`, `filterReports` and `formatDuration` to `future/nexus/cli`, with the types they use
- Fix a printer a chained command binds to be finished with the run
- Change! `program` to take its `root` alone, the run taking its scenarios and detectors
  Migrate: Move `scenarios` and `detectors` from `program` to the run: `runProgram(program({ root }), { output: scenarioOutput({ scenarios, detectors }) })`, or `output` in what `launch` loads.
- Change! `runProgram` to take the arguments as its `argv` setting instead of its second parameter
  Migrate: Replace `runProgram(program, argv, settings)` with `runProgram(program, { argv, ...settings })`.
- Remove! the `future/nexus/cli/constants` entry
