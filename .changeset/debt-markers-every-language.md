---
"@auaust/engrenage": minor
---

- Change `metalbrain debt` to list `@debt` markers from the comments of every registered language, in each file Git does not ignore
- Add the `python` language, with its comment syntax
- Remove! the `list` option of the `auaust/debt-markers` rule and the `DebtMarker` type of `@auaust/engrenage/eslint`
  Migrate: Run `pnpm metalbrain debt` to list debt markers, reading `--output json` for each marker's file, line, column and statement.
- Change the `liquid` language and its comment syntax to register in every scope, not only where the `shopify-theme` preset is active
