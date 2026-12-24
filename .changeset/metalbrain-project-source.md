---
"@auaust/engrenage": patch
---

- Add `ProjectSource`, `createAgentCommitLister`, `createBriefHost`, `createCitationPolicy`, `createReferenceContext`, `hintInstructions`, `isProjectFile`, `loadIssueCheckouts`, `loadPlanningHost`, `loadWorkspace`, `locateInstruction` and `resolveRecordWriteOptions` to `future/metalbrain/commands`, answering metalbrain's planning, references, checkouts, citations, record options, instruction hints and instruction origins from what a config states of a project
- Add `HostFunctions` to `future/metalbrain/config`, the answers only a host can give
- Change the repository of a linked checkout, or of one an agent is dispatched to, to the one its `origin` names, without reading its `package.json`
- Change the planning sheet to name `engrenage sync` as its generator
