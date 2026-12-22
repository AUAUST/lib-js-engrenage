---
"@auaust/engrenage": minor
---

- Add `chain`, `verbosity`, `output` and `timings` to `future/nexus/cli`, the extensions declaring `--next`, the verbosity flags, `--output` and `--timings`: `defaultExtensions` holds them, and a program can drop or replace each
- Change! `chainable: false` on `command` to an annotation
  Migrate: Replace `chainable: false` with `annotations: [chainNotes({ chainable: false })]`, importing `chainNotes` from `future/nexus/cli`.
- Change a program declaring an option an extension also declares to fail naming both
- Change an unknown option close to `--next` to suggest it
