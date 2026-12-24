---
"@auaust/engrenage": minor
---

- Add the `project-structure` section, contributed by `@auaust/batiment`, telling agents to read the structure rule and the existing project maps, the root one and each touched top-level namespace's, before placing code or judging, planning or changing structure
- Change! metalbrain's instructions to stop naming the rules and commands of engrenage and batiment, the structure rule included
  Migrate: Where `.claude/rules/structure.md` is installed: in `AGENTS.md`, above the line referencing `sections/shell.md`, add the lines `<!-- @reference @auaust/engrenage/metalbrain/sections/project-structure.md -->` and `<!-- @end -->`, then run `pnpm engrenage sync`.
- Change the `environment` section to name the commands for linked repositories, code clones and another repository's checkout; every role loads 119 to 139 more words
- Change the check of where a request belongs to sit in the `analysis` section instead of `environment`
