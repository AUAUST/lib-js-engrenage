---
"@auaust/engrenage": minor
---

- Change! `batiment map --check` and the gate to fail on import cycles between modules inside a workspace and across workspaces, reading each file only in the languages its environment selects
  Migrate: Run `pnpm batiment map --check` and break each import cycle listed, such as by moving what both modules import to a third one.
