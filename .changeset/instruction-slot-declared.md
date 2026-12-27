---
"@auaust/engrenage": minor
---

- Change! `agents.instructions` to be read as the installed `@auaust/metalbrain` declares it, unknown fields being left out and named, and an installed metalbrain declaring no such slot being refused
  Migrate: Upgrade `@auaust/metalbrain` to 0.4.0 or later together with `@auaust/engrenage`.
- Change! a project listing a package that states only agent instructions to require `@auaust/metalbrain`, which says where packages state them, the refusal naming it
  Migrate: In a project listing such a package without `@auaust/metalbrain` installed, install it or remove the package from `extensions`.
- Change errors on contributions to `agents.instructions` to name the installed `@auaust/metalbrain` as the owner of the contract, and as the package to update when it is behind
- Remove! `agentsPackageSource` and `instructionEntry` from `@auaust/engrenage/metalbrain/constants`
  Migrate: Import `instructionSlot` from `@auaust/metalbrain/instructions/constants`, whose `packages` and `entry` hold them.
