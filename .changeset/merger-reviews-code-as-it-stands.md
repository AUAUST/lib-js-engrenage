---
"@auaust/engrenage": patch
---

- Change the merger to review the files a commit range changed as they stand at its dispatch base, never commit by commit
- Change a merger run too large for one agent to split across successors by files
- Change the shape skill to dispatch a merger unasked when its commit closes a plan boundary, as a walk does
- Change the debugging skill to let a main-session debugger dispatch gatherers and read-only analysers
