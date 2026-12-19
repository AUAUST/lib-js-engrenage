---
title: Verification
description: Verify and report changes.
---

## Verification

- **During implementation.** Targeted checks: `pnpm engrenage vitest` on the test files, `pnpm engrenage typecheck`, and `pnpm engrenage eslint:fix` on the files you changed by hand.
- **Before delivery, having changed files.** Review against architectural boundaries and quality requirements, not only behavior; run `pnpm engrenage gate --worktree` once on the uncommitted work, adding only checks it lacks.
- **Only where your skill, brief or the user asks for the full gate or the whole test suite.** Run `pnpm engrenage gate --all`; the worktree gate then checks only later changes.
- **Each commit.** Enforced by tooling: the commit gate, never bypassed, formats, lints and checks the changed files; never format by hand.

Write the fewest tests covering each behavior you add or alter, a meaningful edge case included, reusing existing tests first. Report actual results, what blocked you and each check you skipped.
