---
"@auaust/engrenage": minor
---

- Change! the `batiment/import-workspaces` lint rule to refuse any root file importing a workspace, tests and configuration files included, and a workspace importing by path a root file outside every top-level namespace
  Migrate: Run `pnpm engrenage eslint`. For each error of this rule, move the shared code to a top-level namespace of the root, or the importing file into the workspace.
- Fix an import between scopes being reported a second time by the rules on imports between top-level namespaces and test variants
