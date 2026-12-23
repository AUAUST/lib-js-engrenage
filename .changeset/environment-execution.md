---
"@auaust/engrenage": minor
---

- Change! contributed environment presets with an unknown `execution` value to fail as their extension loads, naming the field, even when no environment uses them or one overrides that value
  Migrate: In each preset an extension contributes to `environmentPresets`, replace or remove the `execution` values the error names.
- Change! the `EnvironmentPreset` type and `createEnvironmentPreset` to accept only the hosts, API groups and module formats engrenage knows
  Migrate: Replace or remove the values type checking reports.
