---
"@auaust/engrenage": minor
---

- Stop resolving engrenage's programs, scripts and executables under the `engrenage` condition, which generated `#` aliases no longer set, so `node -C engrenage` no longer changes resolution
- Remove `nodeCondition` from `@auaust/engrenage/constants`
- Remove the `conditions` option of `directorySource`
