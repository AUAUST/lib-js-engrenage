---
"@auaust/engrenage": patch
---

- Add `engrenage migrations [<package>] [--from <version>]`, printing each breaking change and `Migrate:` note of the package's installed changelog after `--from` up to its installed version, newest first, `--from` defaulting to the version sync last upgraded the package from
- Add the `migrations` sync target, printing the migration notes of an upgraded `@auaust/engrenage` once and recording its installed and former versions in the committed `.engrenage/migrations.json`, with or without `@changesets/cli`
