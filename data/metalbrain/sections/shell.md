---
title: Shell
description: Avoid the traps of the shell agents run commands in.
---

## Shell

Commands run in zsh on macOS: write POSIX sh, quote every glob passed as an argument, and pass lists as arrays or through `xargs`. Write text you author into files with the edit tools, never inside a shell or interpreter string (`sed`, `perl`, `awk`, `echo`, heredocs), which expands sigils such as `@` and `$`; shell edits only apply fixed, single-quoted patterns. Enforced by tooling: hooks refuse other traps, each with its fix.

- **Claude Code auto mode.** Unless the user's message names the action, its classifier denies, scratchpad included, installing a package the lockfile lacks, running downloaded code, and deleting a file that existed before the session with changes no commit holds. Read the code's source instead of running it, and move a replaced file to its successor's path instead of deleting it; otherwise ask the user to name the action, or, as a subagent, report it.
