---
"@auaust/engrenage": patch
---

- Add `readsDependencies` to the generators of the `generators` config key: the gate then runs the generator, a workspace's included, when the lockfile changes
- Add the `generators.dependencies` slot, for extensions to name the files recording the project's dependencies
