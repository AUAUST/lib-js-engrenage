---
"@auaust/engrenage": minor
---

- Change! what a contributed preset's `load` returns: a partial config in the config's own shape
  Migrate: Nest each dotted path `load` returns: `{ "src.dirs": ["lib"] }` becomes `{ src: { dirs: ["lib"] } }`.
- Change! the option path `config.origin` takes: an array of keys, such as `["src", "dirs"]`
  Migrate: Pass `config.origin` an array of keys instead of a dotted path.
- Change preset, workspace and root values to merge under the config as each option declares, `environments` entries per name and field
- Fix a workspace overriding one key of an inherited record holding dotted keys dropping its other keys
- Fix a `config-metafile-conflict` error on a default directory when the config only adjusts `src.dirs`
- Add `false` to `git.local.files`, protecting no local file
- Fix `git.local.files` adjustments dropping the list a preset or lower layer sets
