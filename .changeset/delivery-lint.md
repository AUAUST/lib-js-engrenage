---
"@auaust/engrenage": patch
---

- Fix `engrenage gate --worktree` passing over type-aware ESLint errors a change causes in files importing the changed ones: it lints the whole project, still fixing only the changed files
- Add `checkedAtDelivery` to the entries of the `gate.steps` slot: `gate --worktree` also runs the step's whole-project `check`
- Change `engrenage gate --all` to leave ESLint warnings out of its report
