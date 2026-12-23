---
"@auaust/engrenage": patch
---

- Change the `batiment/import-workspaces` lint rule to refuse any root file importing a workspace, tests and configuration files included, and a workspace importing by path a root file outside every top-level namespace
- Fix an import between scopes being reported a second time by the rules on imports between top-level namespaces and test variants
