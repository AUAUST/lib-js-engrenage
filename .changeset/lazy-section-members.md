---
"@auaust/engrenage": minor
---

- Change! The lazily computed members of resolved config sections, such as `git.gitignore`, `typescript.tsconfig` and an environment tsconfig's `path`, are non-enumerable, as class getters
  Migrate: Read these members by name instead of enumerating them with `Object.keys` or a spread.
