---
"@auaust/engrenage": patch
---

- Fix `engrenage link` and `engrenage link --remove` failing when the linked checkout's build is stale, unrecorded or missing an executable: they run in the installed package
- Fix `engrenage link --remove` restoring the installed package a former install put in place, instead of the one the latest install did
- Change the error any other command reports on such a linked checkout to name `engrenage link --remove` beside the build to run, without a stack trace
