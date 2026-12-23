---
"@auaust/engrenage": patch
---

- Fix sync deleting the project's own text with a skill, agent or attribution rule file it removes: only the package's block goes, and the file once nothing else remains
- Fix the blocks of an unlisted package staying in `AGENTS.md`: sync removes those of a package registering no instruction
- Fix removing the last of several blocks sharing one end marker dropping that marker
