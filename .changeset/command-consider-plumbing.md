---
"@auaust/engrenage": patch
---

- Add a "consider" line to each `engrenage` and `metalbrain` command's help, stating when to reach for the command
- Add `consider` to nexus's `command` and `forwardingCommand`, printed by help in every output scenario
- Add `plumbing` to nexus's `command`, `forwardingCommand`, `commandMount` and `directorySource`, marking commands that serve other programs, and the commands below them
- Change help to leave plumbing commands out of its listing, `metalbrain hook` and project scripts included; the `--plumbing` run option lists them, and a plumbing command's own `--help` still prints it
