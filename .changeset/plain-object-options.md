---
"@auaust/engrenage": minor
---

- Change! options taking an object, such as `format`, `src`, `git` or `agents`, to refuse an array, a class instance or any other object that is not plain
  Migrate: Write a plain object, or remove the option where it held an empty array.
