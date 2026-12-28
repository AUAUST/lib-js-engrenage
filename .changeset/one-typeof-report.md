---
"@auaust/engrenage": patch
---

- Fix `typeof` tests reported twice in projects listing `@auaust/toolkit`: toolkit's `prefer-type-guard` alone reports those a guard covers
- Add the `ignore` option of `engrenage/no-runtime-typeof`, the types whose comparisons go unreported
- Add `rulesBeside` to `eslint.packs` entries, the rule entries a plugin takes beside another pack's rule
