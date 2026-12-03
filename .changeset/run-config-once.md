---
"@auaust/engrenage": minor
---

- Apply the `debug` config key from the run's first config load, so `debug: true` also prints info reports and the run's timings, not only a failure's stack
- Resolve the config once per CLI run, every command of a chain and the failure report reading it
- Give the run context a `run` shared by every invocation of a chain, holding the run's reporter, `enableDebug` and `read`, which holds each `RunSlot`'s value once per run
- Pass the run context to `RunSettings.resolveDebug`, which now settles the level through `run.enableDebug` instead of returning it
