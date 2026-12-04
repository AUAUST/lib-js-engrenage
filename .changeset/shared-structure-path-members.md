---
"@auaust/engrenage": patch
---

- Fail with `shared-structure-path` when unqualified directories of one namespace hold a root role directory or any other top-level directory of the same name
- Fail alias resolution with the structure's `shared-structure-path` and `qualified-address-collision` diagnostics instead of a raw alias collision
- Skip the import cycle search and the alias listing of `batiment map` while the structure holds such a collision
- Fail alias resolution naming both files, and pointing to `qualified`, when unqualified directories of one namespace hold root files of the same alias stem
