---
"@auaust/engrenage": patch
---

- Change `batiment map --check` to fail on workspaces depending on each other, on top-level namespaces granted imports of each other, and on a published package depending on an unpublished workspace outside its `devDependencies`
- Fix `batiment map` printing the scope tree's warnings a second time as errors
