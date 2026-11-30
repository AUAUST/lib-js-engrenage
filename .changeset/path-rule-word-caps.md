---
"@auaust/engrenage": patch
---

- Cap the words of each authored Claude rule loaded through `paths` in `.engrenage/word-caps.json`, as `rule:<path under .claude/rules>`, seeding missing caps and leaving rules sync generates uncapped
