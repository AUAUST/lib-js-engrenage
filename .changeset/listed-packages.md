---
"@auaust/engrenage": minor
---

- Add package names to `extensions`: a listed package states its rules, skills, agents and sections as plain data, `{ instructions: [...] }`, the default export of its `./agents` path, and needs no engrenage import
- Add `packages` to list slot declarations, opening a slot to listed packages at the path and key it names
- Fix the rules, skills and agents of an extension staying installed once the config no longer lists it: sync removes those of a package registering no instruction any more
- Change! `createFragmentSources` and `createMetalbrainFacts` of `metalbrain/facts` to take the package shipping metalbrain's own instructions
  Migrate: Pass `{ name, root }` of that package, `@auaust/engrenage` and its root URL, as the first argument of `createFragmentSources` and as `metalbrain` to `createMetalbrainFacts`.
