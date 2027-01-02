---
"@auaust/engrenage": patch
---

- Fix top-level namespaces placed through `environments` by a preset of a structured kind, which ignored the kind's structure, roles and layout: their files are now checked, linted, formatted and mapped as the kind states, so new errors can appear, the root gives them the `#<name>` alias their kind allows, and their metafiles, `purpose`, `debt` and contributed fields apply
- Fix top-level namespaces placed through the `files` of an `environments` entry, which held none of those files
- Fix `environments` entries for the namespaces of the `shopify-theme` preset, whose `dirs` left the namespace in place and whose `purpose`, `debt` and contributed fields were refused
