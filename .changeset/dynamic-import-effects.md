---
"@auaust/engrenage": patch
---

- Charge only the exports `auaust/import-effects` sees a dynamic import invoke or read, through `await` and the binding, destructured name or member it reaches
- Hint a dynamic import or namespace import that escapes unfollowed as passing its callable exports, in `auaust/import-effect-hints`
