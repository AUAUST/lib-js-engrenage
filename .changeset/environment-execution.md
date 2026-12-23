---
"@auaust/engrenage": patch
---

- Change contributed environment presets with an unknown `execution` value to fail as their extension loads, naming the field, instead of once an environment uses them; the `EnvironmentPreset` type and `createEnvironmentPreset` now accept only the known hosts, API groups and module formats
