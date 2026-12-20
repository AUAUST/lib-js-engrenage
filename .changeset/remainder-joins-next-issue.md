---
"@auaust/engrenage": patch
---

- Change the handling of a `Thoroughness stop: remainder`: the dispatcher first makes the next issue of that role ready, then briefs one agent on the remainder and that issue, the remainder going alone only when no issue can join it
