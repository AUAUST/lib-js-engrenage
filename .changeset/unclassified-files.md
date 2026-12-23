---
"@auaust/engrenage": patch
---

- Change the structure checks to report each file of a top-level namespace, namespace or domain directory that matches no role as `unclassified-file`, an error under `strict` and a warning under `loose`
- Change the `skip` of `Filesystem.list` to leave out matching files, not only directories
- Fix the structure walk reading git-ignored files, a directory holding only such files no longer counting as a domain
