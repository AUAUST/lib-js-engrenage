---
"@auaust/engrenage": patch
---

- Add web search to the `gatherer` agent
- Change dispatching agents to brief one agent on all the work ready, whatever its kinds, under the most involved role it needs, never splitting it by an estimate; the agent picks from the titles what goes together, and a coherent first step with the phases it found counts as a good result
- Change agents to keep at most two agents in flight besides gatherers, unless the user sets another number
- Change the dispatch hook to accept issues ready for a worker in a debugger's brief naming other work too
- Change resume prompts and handoffs to be written from what the agent already knows, with no lookup from the moment they are asked for
- Change agents to write everything under `.ai/` whatever agents are in flight
- Change `planning walk check` to list the followers of an issue without a note on what it leaves unchecked
- Change curation to dispatch one analyser per stage, and planning sessions one planner on several items; each role loads 46 to 155 more words
