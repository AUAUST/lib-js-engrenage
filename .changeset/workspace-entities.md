---
"@auaust/engrenage": minor
---

- Change! structure, role, boundary, effect and doc lint rules to place each workspace's files in the workspace's own top-level namespaces, domains and roles, as the root's
  Migrate: Run `pnpm engrenage eslint` and fix the errors it reports in workspace files, such as tests to move under the environment they test (`home/tests/src/…` for `home/src/…`), or record them with `pnpm engrenage eslint:suppress`.
