---
"@auaust/engrenage": minor
---

- Change! the `testutils` role to `testhelpers`, read from `helpers` directories under the tests environment, no longer from `testutils` or `utils`
  Migrate:
  1. Rename each `testutils/` and `utils/` directory under your tests to `helpers/`, updating its imports.
  2. Replace the `testutils` preset and role name with `testhelpers` in your config and metafiles.
- Change! the `fixtures` role to `testfixtures`, still read from `fixtures` directories
  Migrate: Replace the `fixtures` preset and role name with `testfixtures` in your config and metafiles.
- Add! the `testdoubles` role, read from `doubles` directories under the tests environment: stub, fake and spy factories, each building its double on call and holding no module-level state shared between tests
  Migrate: Move each stub, fake and spy factory from your test helpers into a `doubles/` directory, updating its imports.
- Change! a role declaring `aliases` to be read only from them, no longer also from its name
  Migrate: In each role declaring `aliases`, list the role's name among them to keep reading directories named after it.
