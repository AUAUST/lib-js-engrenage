---
"@auaust/engrenage": patch
---

- Have agents record each instruction lapse they see, a user's correction included, in the `instruction-lapse` log
- Count lookups and retries a silent or ambiguous instruction costs as instruction lapses, and work-product defects as none
- Limit friction to what tools or the environment cost, the project's code and docs included
- Have curation turn recurring instruction lapses into backlog entries
