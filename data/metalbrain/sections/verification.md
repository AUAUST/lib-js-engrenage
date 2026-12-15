---
title: Verification
description: Verify and report changes.
---

## Verification

| When                                                                                    | Check                                                                                                                                                                                                   |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| During implementation                                                                   | Targeted checks; lint the files you changed by hand with `pnpm engrenage eslint:fix`                                                                                                                    |
| Before delivery, when you changed files                                                 | Review against architectural boundaries and quality requirements, not only behavior; run the worktree gate, `pnpm engrenage gate --worktree`, once on the uncommitted work, adding only checks it lacks |
| Only where your skill, brief or the user asks for the full gate or the whole test suite | Run `pnpm engrenage gate --all`: every check the project configures for it, the whole test suite included                                                                                               |
| Each commit                                                                             | Pass the commit gate, never bypassing it; it formats, lints and checks the changed files, so never format by hand                                                                                       |

- Where the full gate runs, the worktree gate checks only the changes made after it.
- Write the fewest tests covering each behavior your change adds or alters, a meaningful edge case included. Reuse existing tests before adding new ones.
- Report actual results, what blocked you and each check you skipped.
