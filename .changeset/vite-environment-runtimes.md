---
"@auaust/engrenage": minor
---

- Fix Vite and Vitest configs failing when the environments on the package entries run different runtimes
- Add the consumer and build target of each Vite environment from the host and runtime of the engrenage environment it is named after, else the one holding its inputs (the client's defaulting to the root's `index.html`)
- Change the Vite client's build target to come from the environment holding its inputs, set on `environments.client` instead of the top-level `build.target`
- Change! `vite build` to fail on a Vite environment that is not the client and runs no engrenage environment, or whose inputs lie in several
  Migrate: name such an environment after the engrenage environment it runs, give it inputs inside one, or state its `consumer` and `build.target`.
- Change Vite's tsconfig types per host: `vite/client` only for browser environments, `vite/types/importMeta.d.ts` for Node and isomorphic ones
- Change! a build tool's `types` and `globals` to records keyed by host (`browser`, `isomorphic`, `node`)
  Migrate: in an extension contributing to `build.tools`, key `types` and `globals` by each host they apply to.
