---
"@auaust/engrenage": patch
---

- Print the entries `metalbrain show` finds and list the IDs naming no open entry, without failing
- Add `tap` and `merge` to the `pending` log
- Remove optional log fields with `<log> update <id> --unset <field>`
- Name an unknown command before the options following it
- Record agent runs whose thoroughness state file is unreadable, warning with the file in `metalbrain agents stats`
