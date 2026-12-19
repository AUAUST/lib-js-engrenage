---
"@auaust/engrenage": patch
---

- Add further `Issue:` and `Draft:` lines to a worker's or debugger's brief: the dispatch hook checks each, refuses the brief naming every one not ready, and agent stats list the carried issues beside the run's own
- Change the dispatch hook to refuse an `Issue:` or `Draft:` line past a brief's opening lines, which it left unchecked
- Fix reports of agents isolated in a worktree: those they write under `.ai/reports/` are copied to the dispatching session's project, and a worktree dispatch briefing another report path is refused
