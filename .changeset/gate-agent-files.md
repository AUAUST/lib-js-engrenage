---
"@auaust/engrenage": patch
---

- Add `readBy` to the file resources an extension declares under `owns.files`: the names of the only gate steps reading those files, every other step leaving them out of the commit and worktree gates
- Add a report of each file a gate step takes although its `readBy` leaves that step out, a warning in the commit and worktree gates, which then run every step on the file, and a failure in `gate --all`
- Add `selects` to `gate.steps` entries, telling which files the step takes for that report
- Change the commit and worktree gates to run each step only on the changed files it reads, and not at all without any: metalbrain's records go to `sync --check` alone and files `git.local.files` keeps local to none, so changing only those leaves a passing gate's other checks valid
- Change `gate.steps` runs to receive an empty `files` when the changes they read only delete files
- Change metalbrain's records to be marked in `.gitattributes` and `.prettierignore` without `agents.preferred` too
- Fix the gate failing when one of metalbrain's records or local files changes while it runs, the commit keeping each record as it was staged
- Fix the gate passing without any check when the changes only delete files
