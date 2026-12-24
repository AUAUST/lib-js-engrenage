---
"@auaust/engrenage": minor
---

- Remove! the lint option `structure`: structure lint now runs as packs of `@auaust/batiment`, chosen in `extensions` of the engrenage config
  Migrate:
  1. `structure: false`: set `{ "@auaust/batiment": { "eslint.packs": false } }` in `extensions`.
  2. `structure: { importLayers: false }`: turn `batiment/import-layers` off in ESLint's `rules`; likewise for any other rule.
- Remove! `debtMarkers` from the lint option `structure`: `metalbrain/debt-markers` now runs as a pack of `@auaust/metalbrain`
  Migrate: Where `structure` or its `debtMarkers` is `false`, set `{ "@auaust/metalbrain": { "eslint.packs": false } }` in `extensions`, or turn `metalbrain/debt-markers` off in ESLint's `rules`.
- Remove! `boundaryMessages` from `@auaust/engrenage/eslint/constants`
