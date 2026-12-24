---
"@auaust/engrenage": patch
---

- Add `ProjectSource`, `createAgentCommitLister`, `createBriefHost`, `createReferenceContext`, `loadIssueCheckouts`, `loadPlanningHost` and `loadWorkspace` to `future/metalbrain/commands`, answering metalbrain's planning, references and checkouts from what a config states of a project
- Add `HostFunctions` to `future/metalbrain/config`, the answers only a host can give
- Change the repository of a linked checkout, or of one an agent is dispatched to, to the one its `origin` names, without reading its `package.json`
