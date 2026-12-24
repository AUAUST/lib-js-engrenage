---
"@auaust/engrenage": minor
---

- Remove! `discovered` from roles, from `src`, `tests`, `bin` and `scripts`, and from the entries of `workspaces.globs`
  Migrate: Delete each `discovered` setting; on a role whose files export defaults, set `exports: "default"`.
- Remove! `files.discovered` from the ESLint scope references
  Migrate: Where the `files` or `ignores` of a lint rule you contribute name it, name the scope of an environment instead, such as `files.src`.
