---
"@auaust/engrenage": minor
---

- Change! `engrenage init` to make every library private by default, and to fail before writing anything on an unscoped one not stated public
  Migrate: Scope the library's name, or state `"publishConfig": { "access": "public" }` in its `package.json` before running `engrenage init`.
- Change `engrenage init` to start a missing `package.json` itself instead of running `pnpm init`
- Change the ESLint config to require the `repository` field of `package.json` only where the checkout has an `origin` remote
