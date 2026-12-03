---
"@auaust/engrenage": patch
---

- Resolve the paths, directories and globs given to tool commands from the directory the command was invoked from, a package script's included
- Skip the paths that match no file in `eslint:fix`, `prettier` and `prettier:check`
- Fail on a command group's own option given before its subcommand instead of ignoring it
