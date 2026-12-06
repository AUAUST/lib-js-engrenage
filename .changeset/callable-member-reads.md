---
"@auaust/engrenage": patch
---

- Fix `auaust/import-effect-hints` charging a read of a callable global or imported member, such as `const random = Math.random`, as invoking it instead of as passing it uninvoked
