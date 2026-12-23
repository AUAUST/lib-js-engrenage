---
"@auaust/engrenage": patch
---

- Change `batiment map` to print every workspace's structure, its `--json` facts holding each top-level namespace under its ID, such as `theme/src`
- Fix `batiment map --check` and the gate passing on structure errors inside a workspace, and `engrenage sync`, its check and `engrenage init` ignoring those that stop them at the root
