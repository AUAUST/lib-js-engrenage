---
"@auaust/engrenage": patch
---

- Fix `metalbrain hook claude PreToolUse guardToolUse` letting through `kill`, `killall` and `pkill` calls and expanded `metalbrain` arguments it is meant to deny
- Add `trappedPrograms` and `commandPathPrefix` to `future/metalbrain/runtimes/constants`
