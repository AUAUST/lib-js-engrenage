---
"@auaust/engrenage": minor
---

- Add `chain`, `verbosity`, `output` and `timings` to `future/nexus/cli`, the extensions declaring `--next`, the verbosity flags, `--output` and `--timings`: `defaultExtensions` holds them, and a program can drop or replace each
- Add `split`, `set`, `wrap` and `remark` to `extension` in `future/nexus/cli`: splitting a run into several invocations, setting its verbosity or scenario, reporting once it ends and stating facts of commands that help prints
- Change! the options every command accepts to come from the run's `extensions` alone
  Migrate: Where `runProgram`, `launch` or `resolveInvocation` receives its own `extensions`, spread `defaultExtensions` into them to keep `--next`, the verbosity flags, `--output` and `--timings`.
- Change! `chainable: false` on `command` to an annotation
  Migrate: Replace `chainable: false` with `annotations: [chainNotes({ chainable: false })]`, importing `chainNotes` from `future/nexus/cli`.
- Change a program declaring an option an extension also declares to fail naming both
- Change an unknown option close to `--next` to suggest it
