---
"@auaust/engrenage": minor
---

- Change! `batiment map --check` to fail on workspaces depending on each other, on top-level namespaces granted imports of each other, and on a published package depending on an unpublished workspace outside its `devDependencies`
  Migrate: Run `pnpm batiment map --check`. Remove one side of each cycle listed; for a published package, move the workspace to `devDependencies` when only development needs it, otherwise publish it.
- Fix `batiment map` printing the scope tree's warnings a second time as errors
