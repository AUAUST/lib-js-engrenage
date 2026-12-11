---
"@auaust/engrenage": patch
---

- Add the optional `exclusive: true` field of a `gate.steps` entry, running the step alone once the other steps of its phase have settled
- Change the gate to run Vitest alone after its other checks, so a test's timeouts no longer depend on the checks running beside it
