---
"@auaust/engrenage": minor
---

- Fix Vite and Vitest configs failing when the environments on the package entries run different runtimes
- Add the consumer and build target of each Vite environment named after an engrenage environment, from its host and runtime
- Change the Vite client's build target to come from the environment covering Vite's root, set on `environments.client` instead of the top-level `build.target`
- Change Vite's tsconfig types per host: `vite/client` only for browser environments, `vite/types/importMeta.d.ts` for Node and isomorphic ones
- Change! a build tool's `types` and `globals` to records keyed by host (`browser`, `isomorphic`, `node`)
  Migrate: in an extension contributing to `build.tools`, key `types` and `globals` by each host they apply to.
