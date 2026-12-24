---
"@auaust/engrenage": patch
---

- Add web search to the `gatherer` agent
- Change dispatching agents to brief one agent on all the ready work of one kind, questions to an analyser and changes to a debugger or worker, never splitting it by an estimate
- Change dispatched agents to pick from the titles of their brief what goes together, to stop with a coherent first step and the phases they found once the work begun shows too large, and to finish the other works when one is stopped
- Change agents to close the finished issues of a stopped batch and brief the unread ones again
- Change the thoroughness warnings to state the rule the agents' instructions state
- Change agents to keep at most two agents in flight besides gatherers, unless the user sets another number
- Change the dispatch hook to accept issues and drafts ready for a worker in a debugger's brief naming other work too
- Change `planning walk check` to print the title of each ready issue, and to list as its followers ready issues for a worker and a debugger alike, each with its role and title
- Change resume prompts and handoffs to be written from what the agent already knows, with no lookup until they are written
- Change agents to write drafts, records, handoffs and reports whatever agents are in flight
- Change the review of a large instruction change to one writer that also applies the fixes it is confident are necessary, with no further round
- Change the consultant of a walk to handle every issue it is sent, as far as the code and settled records decide it, instead of one per free slot, and to put one leaf settling what the rest builds on first where nothing yet does
- Change curation to dispatch one analyser per stage, and planning sessions one planner on several items
- Change every role to load 62 to 266 more words, except `shape`, which loads 73 fewer
