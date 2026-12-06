---
"@auaust/engrenage": minor
---

- Remove! the deletion on sync of the Codex files releases before 0.18.0 generated, and `formerCodexFiles` from `@auaust/engrenage/future/metalbrain/runtimes/constants`
- Remove! the deletion on sync of hook entries running `engrenage-hook claude` or `engrenage agents claude hook`, and both from `claudeHookMarkers`
- Remove! the reading of run records and running markers written before 0.18.0 from agent stats, those holding a `budget` entry, a single `model` and `tokens`, or a bare role
