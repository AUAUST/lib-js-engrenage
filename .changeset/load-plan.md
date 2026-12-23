---
"@auaust/engrenage": minor
---

- Add `metalbrain agents load`, stating by section and contributor the words the session, an agent, a skill or a path loads, those always read apart from those read on a condition
- Add `readings` to the entries of the `agents.instructions` slot, valuing each document and rule their readers read beyond the body as `always`, `sessions` or `condition`
- Add `files` to the `agents.runtimes` slot, listing the instruction files a runtime loads by itself
- Change! `engrenage sync` to fail when an instruction entry whose body the project holds links a document or rule its `readings` lacks, or names one nothing links
  Migrate: Give each such entry `readings: { "<path under its package's metalbrain directory, without .md>": "<always, sessions or condition>" }`, as the failure lists them.
