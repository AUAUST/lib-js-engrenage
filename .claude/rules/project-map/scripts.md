---
paths:
  - scripts/**
---

# Project map: scripts

```
scripts/  The repository's own maintenance programs, which engrenage runs as project scripts: Node programs run only in this repository, never published.  (global roles: constants.ts *.d.ts tsconfig.json tsconfig.*.json executable.ts program.ts *.ts)
├─ codegen  Generate source modules from authoritative definitions.
└─ pnpm  Compare the pnpm range engrenage ships with the newest pnpm.
```

Programs: one directory per program, whose `program.ts` default-exports the program and whose optional `executable.ts` imports it and hands it to extendo's `launch`; a directory without `program.ts` is a domain the programs share, its `index.ts` its surface; below a program, one directory per command group, whose `index.ts` declares it; `actions/` holds one action module per command; any other module holds a command, several or a group, which a group's `index.ts` declares or loads.
