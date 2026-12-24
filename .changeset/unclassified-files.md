---
"@auaust/engrenage": minor
---

- Change! the structure checks to report each file of a top-level namespace, namespace or domain directory that matches no role, except `.gitkeep`: as `unselected-language` when its environment does not select its language, as `mislocated-file` when a role of another top-level namespace names it, otherwise as `unclassified-file`, each an error under `strict` and a warning under `loose`
  Migrate: Run `pnpm batiment map --check`, then for each file listed, move it to where a role matches it, enable the role it needs, such as `entry` for `src/entry.ts`, declare one, or delete it.
- Change the `skip` of `Filesystem.list` to leave out matching files, not only directories
- Fix the structure walk reading git-ignored files, a directory holding only such files no longer counting as a domain
