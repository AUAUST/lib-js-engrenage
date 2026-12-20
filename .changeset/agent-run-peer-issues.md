---
"@auaust/engrenage": minor
---

- Change! agent runs to list every issue their brief names in `issues`, replacing `issue` and `carried` in the `AgentRun` and `AgentTask` types and in recorded run files, earlier files staying readable
- Change agent stats to tell `Thoroughness stop: remainder` from `Thoroughness stop: split`, as the outcomes `thoroughness-remainder` and `thoroughness-split`
- Change thoroughness warnings to state by themselves what to finish, when to stop and how to open the report
- Fix the thoroughness level of an agent whose brief follows other transcript entries, which fell back to its role's default
