---
title: Verification
description: Verify and report changes.
---

## Verification

| When                                                 | Check                                                                                                                                                                                                   |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| During implementation                                | Targeted checks; lint by hand with `pnpm engrenage eslint:fix <files>`                                                                                                                                  |
| Before delivery, when you changed files              | Review against architectural boundaries and quality requirements, not only behavior; run the worktree gate, `pnpm engrenage gate --worktree`, once on the uncommitted work, adding only checks it lacks |
| Your skill, brief or the user asks for the full gate | Run `pnpm engrenage gate --all`: all the project's QA automation, the whole test suite included                                                                                                         |
| Each commit                                          | Pass the commit gate, never bypassing it; it formats, lints and checks the changed files, so never format by hand                                                                                       |

- Run the full gate or the whole test suite only where asked: for one change they are slow and mostly noise, the worktree gate's related tests catching most failures. Where the full gate runs, the worktree gate checks only the changes made after it.
- Write the minimum tests needed for confidence, usually one expected case and one meaningful edge case. Reuse existing tests before adding new ones.
- Report actual results, what blocked you and each check you skipped.
