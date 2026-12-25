---
"@auaust/engrenage": minor
---

- Remove! `syncAgentFiles` from `metalbrain`
  Migrate: call `syncAgents` of `@auaust/engrenage/metalbrain` instead, which also writes the rules `agents.rules` generators return
