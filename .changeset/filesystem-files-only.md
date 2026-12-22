---
"@auaust/engrenage": minor
---

- Remove! `format` from the `Filesystem` extensions receive; sync and every command settling changes still format the files they stage
  Migrate: Delete calls to `filesystem.format`.
- Remove! `readJsonFile` and the `FileFormatter` type from `./filesystem/internals`
  Migrate: Replace `readJsonFile(path)` with `JSON.parse(await readFile(path, "utf-8"))`.
