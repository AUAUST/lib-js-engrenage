---
"@auaust/engrenage": minor
---

- Run the whole test suite in `engrenage gate --all`, failing the gate when a test fails
- Add `engrenage gate --all --skip <step>` to leave out whole-project checks or configured commands by name
- Drop the workflows' test job and the `ci:test` script requirement unless `github.testShards` is above 1; with shards, run the check job's `ci:check` with `--skip=vitest`
- Write `ci:test` in `engrenage init` only when `github.testShards` is above 1, and leave it out of the `ci` script
