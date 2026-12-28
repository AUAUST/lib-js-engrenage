---
"@auaust/engrenage": patch
---

- Fix `ci:build` leaving out workspaces: in a project with workspaces, sync writes it to run the root's `build` script, then that of each workspace having one, and `ci` runs it
