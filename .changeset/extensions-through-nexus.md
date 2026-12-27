---
"@auaust/engrenage": minor
---

- Change! the slots an extension owns to state their policy in `kind` alone, `cardinality` being no longer read
  Migrate: In each slot declaration stating `cardinality: "one"`, state `kind: "bucket"` instead; an extension only contributing to slots needs no change.
- Change! a slot declaration stating `kind: "data"` to be refused
  Migrate: State `kind: "list"`, or `kind: "bucket"` where it also stated `cardinality: "one"`.
- Change! an entry of a hook slot, such as `sync.done`, to be refused when its `load` gives a module without a default export, instead of taking the module's only export
  Migrate: Export the subscriber as `default`, or select it in `load`: `const { name } = await import("…"); return name;`.
- Change! an entry's fields that its slot does not know to be left out of the entry the slot's readers receive, instead of kept
- Add contributions stating the version of the slot they are written for, as `{ version, entries }`, and `formerNames` on extensions, slots and entries, by which configs and packages may still name them
