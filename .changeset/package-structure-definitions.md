---
"@auaust/engrenage": patch
---

- Add structure definitions supplied by any package listed in `extensions`, as plain data under the `namespaceKinds`, `environmentPresets`, `roles`, `layouts` and `namespaces` keys of its `./batiment` export, a field the slot does not take being left out with a warning
- Add roles such a package makes a default of the namespace kinds their `defaultIn` names, any other namespace enabling them by name
- Add top-level namespaces such a package places on `dirs` or `files` without config, in each scope holding them, the `environments` entry of the same name overriding its `preset`, `dirs` and `files`
