---
"@auaust/engrenage": minor
---

- Add `future/metalbrain/planning`, issue planning behind metalbrain's own entry, with `declarePlanningOptions` declaring the options it acts on
- Add `future/metalbrain/files`, the `Filesystem` port of metalbrain and its file helpers
- Add the `CitationPolicy` type and `formatUncitableCitations` to `future/metalbrain/records`
- Change! the `GithubWrite` type to export from `future/metalbrain/planning` instead of `github`
  Migrate: Import `GithubWrite` from `@auaust/engrenage/future/metalbrain/planning`.
- Change! the planning extension's name to `@auaust/metalbrain/planning` instead of `tools/github/issues/planning`
  Migrate: Replace `tools/github/issues/planning` with `@auaust/metalbrain/planning` wherever your instruction files, such as in `@extension` blocks, or your config name the extension.
- Change sync to remove the installed rules of an extension that became inactive
- Add `nameScope` to list slots of extensions, the entry field within each value of which entry names are unique
- Change the `agents.instructions` slot to accept entries of different kinds sharing a name, such as a skill and its agent
