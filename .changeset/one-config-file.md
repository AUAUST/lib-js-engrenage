---
"@auaust/engrenage": minor
---

- Change! config loading to refuse two files of one tool differing only by extension, such as `eslint.config.js` beside `eslint.config.ts`, instead of silently reading the first
  Migrate: Delete the file the error names that the project does not use.
