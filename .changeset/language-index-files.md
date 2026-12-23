---
"@auaust/engrenage": minor
---

- Add `indexFile` to the languages an extension registers through batiment: the file making a directory a domain where an environment's roles name none
- Change! an environment whose roles name no index file, and which selects neither TypeScript nor JavaScript, to take no domain from an `index.ts`
  Migrate: Give the environment an `index` role whose `file` is `index.ts`.
- Change! `indexFile` of `NamespaceFileNames` to `undefined` where neither roles nor languages name an index file
