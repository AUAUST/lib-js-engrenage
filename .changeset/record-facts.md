---
"@auaust/engrenage": patch
---

- Add a `facts` field to backlog entries and discarded solutions, set by repeating `--facts` on `add` and `update`, each fact one line of at most 25 words outside the entry's word cap
- Accept `facts` in `backlog update --unset`
- Print facts in `show` and leave them out of `list` lines
