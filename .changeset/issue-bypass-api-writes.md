---
"@auaust/engrenage": patch
---

- Judge a bypassed `gh api` issue or comment write against the issue contract and word caps when its text comes from `-f` or `-F` field values, `-F body=@<file>` included, refusing only `--input` and GraphQL text writes
- Judge a write through a path-qualified `gh`, such as `/opt/homebrew/bin/gh`, as through `gh`
- Measure a body file's text against the word caps instead of the command's
- Name the `gh` call in each `GithubWrite` through its `label`
- Read option values attached to their short flag, such as `-fbody=…`, `-XPATCH` or `-b"…"`, when judging a bypassed issue write
