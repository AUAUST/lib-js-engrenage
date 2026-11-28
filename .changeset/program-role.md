---
"@auaust/engrenage": patch
---

- Add the `program` role: a scripts program's `program.ts` default-exports it, its `executable.ts` imports that file and launches it
- Find scripts by the files of the scripts environment's `program` and `executable` roles
- Make the `executable` option of `directorySource` optional, mounting only directories holding its `entry` without it
