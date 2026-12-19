---
"@auaust/engrenage": patch
---

- Change the shared `AGENTS.md` sections and the agent-records and git rules to drop rules restated elsewhere, by a command's `--help` or output, or enforced by the commit gate, so every agent role loads about 550 fewer words
- Change dispatched agents to read their thoroughness ceiling, report and worktree start rules from their agent file, so main sessions no longer load them
- Change dispatchers to split an issue past one agent's worth into issues of their own before dispatching, never briefing part of an issue
