---
"@auaust/engrenage": patch
---

- Fix a thrown value other than an error or a string printing as `[object Object]` in the messages engrenage and metalbrain report, such as sync, gate, issue and hook failures: they now show its fields
