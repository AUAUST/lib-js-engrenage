---
"@auaust/engrenage": patch
---

- Add the `unselected-language` structure finding, reporting a file outside any role whose registered language its environment does not select, instead of `unclassified-file`
- Add the `mislocated-file` structure finding, reporting a file outside any role that a role of another top-level namespace names, instead of `unclassified-file`
