---
"@auaust/engrenage": patch
---

- Fix `engrenage sync` keeping in `.engrenage/sync.json` the compiler options it recorded for a tsconfig it no longer writes, such as a root `tsconfig.<environment>.json` before 0.23.0
