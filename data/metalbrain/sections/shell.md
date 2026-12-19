---
title: Shell
description: Avoid the traps of the shell agents run commands in.
---

## Shell

Commands run in zsh on macOS: write POSIX sh, quote every glob passed as an argument, and pass lists as arrays or through `xargs`. Enforced by tooling: hooks refuse other traps, each with its fix.

- **Worktree isolation.** Claude Code refuses compound commands, heredocs and text naming git: run each git command alone; write files with the edit tools.
- **Claude Code auto mode.** Unless the user's message names the action, its classifier denies, scratchpad included, installing a package the lockfile lacks, running downloaded code, and deleting a file that existed before the session with changes no commit holds. Read the code's source instead of running it, and move a replaced file to its successor's path instead of deleting it; otherwise ask the user to name the action, or, as a subagent, report it.
