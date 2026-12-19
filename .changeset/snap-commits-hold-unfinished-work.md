---
"@auaust/engrenage": patch
---

- Change the commit hooks to let a `snap` commit land off the main branch whatever checks fail, reporting the failures; local files and partially staged ones stay refused
- Change the gate to also check the files earlier `snap` commits touched, until a commit of another type passes
- Change the commit hooks to refuse a `snap` commit on the main branch, and a merge commit bringing one no later commit completes
- Add `engrenage gate --defer`, which the pre-commit hook passes to leave failures for the message check
