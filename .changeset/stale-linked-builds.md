---
"@auaust/engrenage": patch
---

- Add a warning, on each run, naming every linked checkout whose build is stale or unrecorded and the command rebuilding it
- Fix a malformed build record in a linked checkout failing every run, `engrenage link --remove` included
