---
"@auaust/engrenage": minor
---

- Remove! `syncFiles`, `anchorGlobs` and `settlePreset` from `./blocks/internals`
- Change! the `BlockSyntax` and `BlockFillers` types to export from `./blocks/internals` instead of the root entry
  Migrate: Import `BlockSyntax` and `BlockFillers` from `@auaust/engrenage/blocks/internals`.
- Remove! the `FileSync` type from the root entry
