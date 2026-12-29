---
"@auaust/engrenage": minor
---

- Add the endings of the files the project's ESLint config lints to its agent hooks, so editing any other file loads neither the project's config nor engrenage; run `pnpm engrenage sync` after changing the files it lints
- Change! the lowest release of `@auaust/metalbrain` engrenage takes to 0.6.2
  Migrate: Install `@auaust/metalbrain` 0.6.2 or later with this release of `@auaust/engrenage`, in one command, then run `pnpm engrenage sync`.
