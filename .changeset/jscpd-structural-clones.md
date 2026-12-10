---
"@auaust/engrenage": patch
---

- Change duplicate detection to report renamed clones, clones merged across small gaps and near-miss functions alongside exact clones, in the gate's clone warnings, `engrenage jscpd:new` and `engrenage jscpd`
- Add the clone's kind to each clone `engrenage jscpd:new` lists
- Add `--no-renamed`, `--no-gap` and `--no-ast` options to `engrenage jscpd:new`, each leaving out one of those detections
