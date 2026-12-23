---
"@auaust/engrenage": minor
---

- Change! config layers setting `exports` on one domain: the highest layer's value replaces the others instead of joining them
  Migrate: List every export of the domain in the highest layer setting its `exports`
- Change! the experimental type `StructureNode`: a domain's `specifier`, `exports` and `internals` are read from its `contributed` values, `internals` staying `undefined` where the domain leaves it to `structure.internals`
  Migrate: Read `node.contributed?.specifier`, `node.contributed?.exports` and `node.contributed?.internals`
