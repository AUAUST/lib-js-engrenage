---
"@auaust/engrenage": patch
---

- Charge reading a callable global or imported member, such as `const random = Math.random`, as passing it uninvoked to `auaust/import-effect-hints` instead of as a read costing what invoking it does
