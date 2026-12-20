---
"@auaust/engrenage": minor
---

- Change! the debt marking details into a `debt` rule, loaded once an agent reads a code file, the agent-records rule keeping for every agent what debt allows, on which condition and up to which limit
  Migrate: run `pnpm metalbrain agents rules add debt`.
- Fix the refusal to resume an agent, which named an instruction section that does not exist
- Change the word-cap failure to allow raising a cap once the added words and the lack of anything to cut are justified
