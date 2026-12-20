---
"@auaust/engrenage": patch
---

- Fix `metalbrain agents stats` failing on a run file or running marker it cannot read: run files of releases before 0.18.0 are read again, their usage unpriced under the model `unknown`, and any other unreadable file is skipped with one warning
