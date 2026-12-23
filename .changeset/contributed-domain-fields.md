---
"@auaust/engrenage": minor
---

- Add domain fields to extensions: an entry of `batiment.contributes.fields` with `member: "domain"` adds an option to every domain, in the config and in `.domain.json`, each typed by augmenting `Batiment.DomainFields`, validated, defaulted and readable under `contributed` on the resolved domain
- Change! `reexport` on a resolved `StructureNode` to `contributed.reexport`, as `batiment/typescript` now contributes it; the config and `.domain.json` keep setting `reexport`
  Migrate: Read `node.contributed?.reexport` in place of `node.reexport`.
