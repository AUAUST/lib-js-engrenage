---
"@auaust/engrenage": patch
---

- Add the `agents.sites` slot, where a listed package contributes the sites sandboxed agent commands may reach, with a metalbrain declaring it
- Change `engrenage sync` to allow sandboxed agent commands `registry.npmjs.org`, and `shopify.dev` in projects using Shopify, each declined through `extensions`, as in `{ "tools/pnpm": { "agents.sites": false } }`
- Add metalbrain's own contributors to those `extensions` chooses among, such as `@auaust/metalbrain/github`
