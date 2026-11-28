---
"@auaust/engrenage": patch
---

- Charge a local function's reads and writes of its enclosing function's variables as that function's own in `auaust/import-effects` when it only runs inside the enclosing function's invocations
