---
"@auaust/engrenage": patch
---

- Change linked runs to block only on a checkout build older than the sources committed at its HEAD, or built from uncommitted changes to its sources, naming the build's commit and HEAD; edits left uncommitted after the build no longer block
- Fix a command whose options read the config, such as `engrenage sync`, crashing with "Commands run only within runProgram" on a blocked linked checkout instead of reporting the stale build
- Remove the `build.sourceExports` option and the `source` export condition it added to the package manifest
