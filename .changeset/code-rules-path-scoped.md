---
"@auaust/engrenage": minor
---

- Change! the Project structure and TypeScript instructions into the `structure` and `typescript` rules, loaded only once an agent reads a code file, so sessions touching no code stop loading them
  Migrate: run `pnpm metalbrain agents rules add structure` and `pnpm metalbrain agents rules add typescript`, then remove the Project structure and TypeScript `@reference` blocks from `AGENTS.md`.
- Change issue drafts, the consultant and the design criteria to state the same rules in fewer words, dropping what the draft checks and command help already state
