---
"@auaust/engrenage": patch
---

- Add the `changesets` gate step, failing a changeset whose summary breaks the changeset format or whose bumps disagree with its `!` lines, where `@changesets/cli` is installed
- Add `stableVersion` and `breakingBumps` to `@auaust/engrenage/changesets/constants`, the `@changesets` block rendering the bump each breaking change takes from them
- Add `migrationCaps` to `@auaust/engrenage/changesets/changelog/constants`
