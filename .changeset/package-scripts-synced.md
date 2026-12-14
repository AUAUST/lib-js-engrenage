---
"@auaust/engrenage": minor
---

- Change! sync to write the package scripts the installed tools contribute, overwriting a different value under their names and removing a leftover entry equal to the value they would get
  Migrate: list each script whose own value you keep in `packageScripts: { exclude: [...] }`.
- Add the `packageScripts` option: `false` leaves scripts to `package.json`, a list or `prepend`, `append` and `exclude` adjust the managed names, an appended name running `engrenage <name>`
- Add the `package.scripts` slot, through which an extension contributes the commands a package script runs
- Remove the scripts step from `engrenage init`, whose sync now writes them
