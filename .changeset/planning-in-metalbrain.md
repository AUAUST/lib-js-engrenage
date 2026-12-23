---
"@auaust/engrenage": minor
---

- Add `future/metalbrain/planning`, issue planning behind metalbrain's own entry, with `declarePlanningOptions` declaring the options it acts on
- Add `future/metalbrain/files`, the `Filesystem` port of metalbrain and its file helpers
- Add the `CitationPolicy` type and `formatUncitableCitations` to `future/metalbrain/records`
- Change! the `GithubWrite` type to export from `future/metalbrain/planning` instead of `github`
  Migrate: Import `GithubWrite` from `@auaust/engrenage/future/metalbrain/planning`.
- Change! the planning extension's name to `tools/metalbrain/planning` instead of `tools/github/issues/planning`
  Migrate: Replace `tools/github/issues/planning` with `tools/metalbrain/planning` wherever your instruction files, such as in `@extension` blocks, or your config name the extension.
