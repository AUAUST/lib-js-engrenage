---
"@auaust/engrenage": minor
---

- Change! `maxCognitiveComplexity`, `maxFunctionLines` and `maxFileLines` of `format` into `cognitiveComplexity`, `functionLines` and `fileLines` of a new `limits` section
  Migrate: move each key set under `format` to its new name under `limits`.
- Change! the default cognitive complexity limit from 20 to 15
  Migrate: simplify the functions `engrenage/cognitive-complexity` newly reports, or set `limits.cognitiveComplexity` to `20`.
- Remove! `complexityLimits` from `@auaust/engrenage/format/constants`
