---
"@auaust/engrenage": minor
---

- Add `extension` and the `extensions` setting of `runProgram`, `launch` and `resolveInvocation` to `future/nexus/cli`: options every command accepts, commands of the root group, and an engine answering a run instead of its command
- Add `help`, `version` and `defaultExtensions` to `future/nexus/cli`: a run given no `extensions` uses the default ones, holding help, which a program can drop or replace
- Add `annotation` to `future/nexus/cli`: what a command states for one extension, typed by it and ignored where the extension is absent
- Change! `consider`, `plumbing` and `help.after` on commands, forwarding commands, mounts and `directorySource` to annotations
  Migrate: Replace the fields with `annotations: [helpNotes({ consider, plumbing, after })]`, importing `helpNotes` from `future/nexus/cli` and keeping the fields given.
- Change! a program's version from a field of its root command to an extension of its run
  Migrate: Remove `version` from the root `command` and pass `extensions: [...defaultExtensions, version("1.2.3")]` to `runProgram`, or in what `launch` loads.
- Change! `resolveInvocation` to know `--help` and `--version` only through its `extensions` setting, resolving to kind `takeOver` instead of `help` and `version`
  Migrate: Pass `extensions: defaultExtensions`, and read a resolution's `extension.name` where its kind is `takeOver`.
- Change `--version` to be accepted after any command, and `help --help` to describe the `help` command
- Change a program declaring a `help` command beside the help extension to fail when it runs instead of in `program`
