---
"@auaust/engrenage": minor
---

- Change `batiment map` to print every workspace's structure, its `--output json` facts holding each top-level namespace under its ID, such as `theme/src`
- Change! `batiment map --check` and the gate to fail on structure errors inside a workspace, and `engrenage sync`, its check and `engrenage init` on those that stop them at the root
  Migrate: Run `pnpm batiment map --check` and fix what it lists, such as a missing `purpose` on the `structure` of a workspace's environment.
- Fix `batiment map` failing its check without printing the structure errors its tree does not show, such as two members sharing an address
