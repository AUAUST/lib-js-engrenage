---
"@auaust/engrenage": minor
---

- Add `gitReader` to `future/metalbrain/planning`, answering planning's Git reads without a host, the current repository being the one `origin` names
- Change! the current repository to be given by a `GitReader`'s `readRepository`, `resolveCurrentRepository` and `resolveRegisteredRepositories` leaving `future/metalbrain/planning`
  Migrate: call `readRepository(root)` of `gitReader`, from `future/metalbrain/planning`; read the registered repositories from the `github` section of the loaded config.
- Remove! `commitKeywordSource` from `git/constants`
  Migrate: state the pattern where you need it.
