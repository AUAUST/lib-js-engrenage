---
"@auaust/engrenage": patch
---

- Fix a skill or agent staying installed once a listed package drops it or the config turns it off: sync removes its blocks, and each file once nothing else remains
- Fix sync removing the block of a skill's supporting file from the project's own skills and agents
