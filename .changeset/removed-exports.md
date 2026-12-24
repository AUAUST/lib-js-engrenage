---
"@auaust/engrenage": minor
---

- Change! `wordCapsFile` to export from `metalbrain/constants` instead of `metalbrain/claude/constants`
  Migrate: Import it from `@auaust/engrenage/metalbrain/constants`.
- Change! `toolsGithubIssuesPlanning` of `@auaust/engrenage/builtins` to `toolsMetalbrainPlanning`
  Migrate: Import it under its new name.
- Remove! `declarationExtension`, `everyTypescriptExtension`, `jsxFlavours`, `moduleExtensions`, `tsxExtensions` and `typescriptExtensions` from `@auaust/engrenage/typescript/constants`
  Migrate: Write the extensions and JSX flavours you use instead.
- Remove! `conventionEntry` from `eslint/constants`, `missingCompassTemplate` from `metalbrain/constants`, `agentsTemplate` from `future/metalbrain/instructions/constants` and the `SkillAgent` type from `future/metalbrain/instructions`
- Remove! `importConfigFile` and `writeFileAtomically` from `filesystem/internals`
- Remove! `Accessors`, `applyInputDefaults`, `createAccessors` and `findValueOrigin` from `options/internals`
