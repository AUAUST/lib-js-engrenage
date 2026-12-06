---
"@auaust/engrenage": minor
---

- Remove! the conversion on sync of legacy `.ai/backlog/<category>.md` categories, the deletion of `.ai/backlog/index.md`, `migrateBacklogCategories` from `@auaust/engrenage/future/metalbrain/backlog`, and `legacyBacklogIndex` and `legacyBacklogExtension` from `@auaust/engrenage/future/metalbrain/backlog/constants`
- Remove! the refusal of `metalbrain backlog create` to take a name a legacy `.md` category holds
- Remove! the migration on sync of `.ai/friction.md` and `.ai/discarded.md` to YAML, and their union merge and Prettier ignore lines in the synced `.gitattributes` and `.prettierignore`
- Remove! the rename on sync of `YYMMDD-xxxx` entry IDs, the `created` times sync backfilled from them, `.ai/renamed-ids.yml` and `renamedRecordIdsFile` from `@auaust/engrenage/future/metalbrain/records/constants`
- Remove! the resolution of `YYMMDD-xxxx` entry IDs passed to metalbrain commands, and the line naming their new ID
- Change! `updateRecord` from `@auaust/engrenage/future/metalbrain/records` to return nothing, and `moveRecord` to return no `id`
