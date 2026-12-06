---
"@auaust/engrenage": patch
---

- Change the `changesets` rule to state the changeset format, the conventions not checked by tools and when a change takes a `Migrate:` note, rendered only where `@changesets/cli` is installed
- Change the `changesets` rule to load only for files under `.changeset/`, the Environment section having agents read it before adding a changeset
- Fix sync failing on the `changesets` rule in a project without `@changesets/cli`
- Add to the `@changesets` block the tie between `<Verb>!` lines and the breaking bump, and the caps of a `Migrate:` note
- Change the shared design criteria to keep code moving consumers off a former release only when cheap, contained and worth more than a migration note
- Add to the Environment section applying the migration notes `engrenage migrations` prints after upgrading a package
