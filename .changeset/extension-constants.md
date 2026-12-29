---
"@auaust/engrenage": minor
---

- Change `roles/extension/extension-imports` to let an `extension.ts` import statically the public constants of any domain and of the namespace root
- Change! `changesetsCli`, `eslint`, `metalbrain`, `packageJsonFile`, `pnpmWorkspaceFile`, `prettier`, `tsdown`, `typescript`, `vite` and `vitest` to be exported from `@auaust/engrenage/constants` only, no longer from the `constants` entry of their tool or of `package`
  Migrate: Import these names from `@auaust/engrenage/constants`.
- Remove! `buildSourcesFile` from `@auaust/engrenage/tsdown/constants`
