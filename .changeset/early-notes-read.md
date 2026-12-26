---
"@auaust/engrenage": patch
---

- Fix `engrenage migrations` failing in a project whose config the upgrade refuses
- Fix `engrenage migrations` starting from an earlier upgrade, or failing without `--from`, before the first sync after an upgrade
