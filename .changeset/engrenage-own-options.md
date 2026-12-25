---
"@auaust/engrenage": patch
---

- Change `agents.preferred` to accept `claude`, and Git hooks to recognise its commits, in a project taking no agent runtime; one a declared `@auaust/metalbrain` states is accepted too
- Add `recognisedAgents` and `defaultInstructionFiles` to `metalbrain/constants`, the agents engrenage recognises by itself and the default of `agents.instructionFiles`
- Add `ownAgents` to `future/metalbrain/commands/constants`, the agents metalbrain has a runtime for, each with its name and variables
