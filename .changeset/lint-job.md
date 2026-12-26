---
"@auaust/engrenage": patch
---

- Add `github.lintJob`, off by default, to run ESLint in a job of its own in the library workflows, through a synced `ci:lint` script, the check job leaving it out
