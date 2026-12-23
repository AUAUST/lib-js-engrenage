---
"@auaust/engrenage": minor
---

- Add agents of their own to the `agents.instructions` slot, as entries of kind `agent` whose body is `./metalbrain/agents/<name>.md` or, through `body`, another entry's
- Add `frontmatter` to the `agents.runtimes` slot, stating how a runtime writes the settings of its skill and agent files
- Change! a skill entry of the `agents.instructions` slot to define no agent, its `agent` field being ignored
  Migrate: Before syncing, which removes agent files no entry registers, move each skill entry's `agent` to an entry beside it, `{ kind: "agent", category: <the skill's>, body: "skills/<skill>", ...agent }`.
