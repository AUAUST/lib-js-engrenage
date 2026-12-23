---
"@auaust/engrenage": minor
---

- Remove! the lint option `structure`: structure lint now runs as packs of `@auaust/batiment`, chosen in `extensions` of the engrenage config
  Migrate:
  1. `structure: false`: set `{ "@auaust/batiment": { "eslint.packs": false } }` in `extensions`.
  2. `structure: { importLayers: false }`: turn `batiment/import-layers` off in ESLint's `rules`; likewise for any other rule.
  3. `debtMarkers`: move it to the option `docs`.
- Change! `extensions` to switch structure lint too: `false` for `eslint.packs` of `@auaust/batiment` turns it off, and `{ "*": { "eslint.packs": { preferences: false } } }` turns `batiment/import-type-barrels` off
- Change! `docs: false` in lint options to turn `metalbrain/debt-markers` off too
- Remove! `boundaryMessages` from `@auaust/engrenage/eslint/constants`
