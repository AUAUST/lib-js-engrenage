---
"@auaust/engrenage": patch
---

- Fix `engrenage migrations` silently omitting releases outside the change line format: a release in the requested range holding text but no change line fails, naming the release and the changelog
