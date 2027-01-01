---
"@auaust/engrenage": patch
---

- Change the commit gate to check only metalbrain's records, without type checking, the structure check, Vitest or `agents.gate.commands`, when nothing else changed since a passing gate on the same commit; the worktree gate leaves those steps out too
- Fix the gate failing when one of metalbrain's records or local files changes while it runs, the commit keeping each record as it was staged
