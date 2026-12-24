---
"@auaust/engrenage": patch
---

- Fix import cycles and import lint missing the modules imported through a hand-declared `package.json` import that lists several targets, such as `["./src/*.ts", "./src/*.tsx"]`
