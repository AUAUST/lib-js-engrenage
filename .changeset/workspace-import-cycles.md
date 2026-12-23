---
"@auaust/engrenage": patch
---

- Change `batiment map --check` and the gate to fail on import cycles between modules inside a workspace and across workspaces, reading each file only in the languages its environment selects
