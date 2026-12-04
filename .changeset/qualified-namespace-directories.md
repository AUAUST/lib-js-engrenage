---
"@auaust/engrenage": patch
---

- Add `qualified` to a namespace directory's `.namespace.json`, addressing everything it holds under its directory name in aliases, domain identities, config keys and export subpaths
- Fail with `qualified-address-collision` when a member of another directory is addressed like a qualified directory
- Compare entry references by namespace as well as domain
