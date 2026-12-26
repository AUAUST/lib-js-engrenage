---
paths:
  - bin/**
---

# Project map: bin

```
bin/  The `engrenage`, `metalbrain` and `batiment` CLIs: Node programs published with the package and run in the user's project, each command thin over `src` domains.  (global roles: tsconfig.json tsconfig.*.json executable.ts *.ts)
├─ batiment  Batiment commands: walk the project structure and report how batiment classifies it.  [debt: Ships batiment's CLI inside engrenage, by an earlier decision outside engrenage's Compass.]
└─ engrenage{gate pnpm}  Project tooling commands.
   ├─ gate  Checks of changes, commits and the whole project.
   └─ pnpm  Package manager maintenance commands.
```

Commands: one directory per command group, whose `index.ts` declares it; the root group's `executable.ts` runs it and `actions/` holds one action module per command; any other module holds a command, several or a group, which a group's `index.ts` declares or loads.
