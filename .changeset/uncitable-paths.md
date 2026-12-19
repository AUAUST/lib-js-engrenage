---
"@auaust/engrenage": minor
---

- Add `agents.citations.transient` and `agents.citations.lasting`, the paths agent texts may not cite beside those git ignores, and the ignored ones they may, `.env` by default
- Change `metalbrain` record writes to refuse an entry or a tap note citing a path other checkouts may lack, and to accept a site of `agents.citations.lasting` whose file is absent
- Change `metalbrain planning issue` `publish`, `comment`, `close` and `check` on a draft, and the Claude hook on direct `gh` issue writes, to refuse a body or comment citing such a path
- Change! `addRecord`, `updateRecord`, `moveRecord` and `findRecordViolations` from `@auaust/engrenage/future/metalbrain/records` to take the project's `citations` policy with the word cap
