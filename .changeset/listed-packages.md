---
"@auaust/engrenage": minor
---

- Add package names to `extensions`: a listed package states its rules, skills, agents and sections as plain data, `{ instructions: [...] }`, the default export of its `./agents` path, and needs no engrenage import
- Add `packages` to list slot declarations, opening a slot to listed packages at the path and key it names or, without a key, to one entry loading the package's module
- Fix what an extension installed staying once the config no longer lists it or it contributes it no more: sync removes its rules, skills, agents and `AGENTS.md` sections, keeping the project's own text
- Change! `createFragmentSources` and `createMetalbrainFacts` of `future/metalbrain/facts` to take the package shipping metalbrain's own instructions
  Migrate: Pass `{ name, root }` of that package, `@auaust/engrenage` and its root URL, as the first argument of `createFragmentSources` and as `metalbrain` to `createMetalbrainFacts`.
