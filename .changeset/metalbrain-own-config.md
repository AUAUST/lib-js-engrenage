---
"@auaust/engrenage": minor
---

- Add `future/metalbrain/config`, defining and loading `.config/metalbrain.ts`, its `host` key taking the answers only a host can give and every other one a value or a function computing it
- Change `metalbrain` commands to run on `.config/metalbrain.ts` where one is found, up to the Git root, and on the engrenage config elsewhere; hooks still take their guards and the stated repository from engrenage
- Add `createConfigProvider` to `future/metalbrain/commands`, finding the projects metalbrain's own config states
- Add `selectPreferredAgents` to `future/metalbrain/runtimes`
- Change `ProjectSource.loadCodeFiles` to allow answering `undefined` for rules on code to load whatever the file
- Remove! `defaultLabelColor` from `github/constants`
  Migrate: read a label's color from the loaded config, which fills it in.
