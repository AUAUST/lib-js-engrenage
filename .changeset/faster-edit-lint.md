---
"@auaust/engrenage": minor
---

- Change the lint of an edited file to run only the rules that can report on it, about 17% faster with the same reports.
- Change! an ESLint config registering `perfectionist`, `sonarjs`, `unicorn` or `unused-imports` itself to fail, even with the version engrenage holds.
  Migrate: Remove these plugins from the `plugins` of your ESLint config; engrenage registers them, so their rules stay available.
