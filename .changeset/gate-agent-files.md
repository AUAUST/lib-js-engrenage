---
"@auaust/engrenage": minor
---

- Add `readBy` to the file resources an extension declares under `owns.files`: the names of the only gate steps reading those files, every other step leaving them out of the commit and worktree gates
- Add a report of each file a gate step takes although its `readBy` leaves that step out, a warning in the commit and worktree gates, which then run every step on the file, and a failure in `gate --all`
- Add `selects` to `gate.steps` entries, telling which files the step takes for that report
- Change the commit and worktree gates to run each step only on the changed files it reads, and not at all without any: metalbrain's records and scratchpad go to the new `agent records` step alone and files `git.local.files` keeps local to none, so changing only those leaves a passing gate's other checks valid
- Change `gate.steps` runs to receive an empty `files` when the changes they read only delete files
- Change metalbrain's records, now with its scratchpad, to be marked in `.gitattributes` and `.prettierignore` without `agents.preferred` too
- Fix the gate failing when one of metalbrain's records or local files changes while it runs, the commit keeping each record as it was staged
- Fix the gate passing without any check when the changes only delete files
- Change! the lowest release of `@auaust/metalbrain` engrenage takes to 0.7.0
  Migrate: Install `@auaust/metalbrain` 0.7.0 or later with this release of `@auaust/engrenage`, in one command, then run `pnpm engrenage sync`.
