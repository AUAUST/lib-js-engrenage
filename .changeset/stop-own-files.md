---
"@auaust/engrenage": patch
---

- Change the check of an agent's stop to refuse only over lint errors no fix resolves, type errors, changesets and lint suppressions in the files that agent changed: it waits on no other gate, writes no project file, and runs no test, generator or configured command, which the commit gate still runs
- Add `stop` to the entries of the `gate.steps` slot, a step's check of the files an agent changed when it stops
- Fix a refused agent being refused again on unchanged files because another agent wrote elsewhere
