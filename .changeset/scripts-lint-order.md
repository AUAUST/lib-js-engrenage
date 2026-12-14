---
"@auaust/engrenage": patch
---

- Fix `engrenage sync` writing package scripts out of the order the `package-json/sort-collections` lint expects, which failed the gate on `package.json` until fixed by hand
