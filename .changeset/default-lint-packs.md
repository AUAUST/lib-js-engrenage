---
"@auaust/engrenage": minor
---

- Change! engrenage's own lint rules to run as the `recommended` and `preferences` packs of the built-in extension `@auaust/engrenage`, chosen in `extensions` of the engrenage config
- Remove! the lint options `comparisons`, `docs`, `imports`, `performance`, `promises` and `stylistic`
  Migrate:
  1. `false`: turn the rules concerned, listed below, `off` in ESLint's `rules`.
  2. `true`: remove it; where it forced a rule on, turn it on in `rules`.
  3. To drop a whole pack, set `{ "@auaust/engrenage": { "eslint.packs": { preferences: false } } }` in `extensions`.
- Remove! the convention names of `comparisons`, `docs` and `performance`
  Migrate: In ESLint's `rules`, name each convention's rule `engrenage/` and its name in kebab case, `noRuntimeTypeof` becoming `engrenage/no-runtime-typeof`; `noInvertedComparisons` becomes `engrenage/no-inverted-boolean-check`.
- Remove! the convention names of `imports`
  Migrate: As above, except, under `engrenage/`:
  1. `exportOrder`: `sort-exports`, `sort-named-exports`.
  2. `importOrder`: `sort-imports`, `sort-named-imports`.
  3. `noUnused`: `no-unused-imports`.
  4. `noUnusedVariables`: `no-unused-vars`.
  5. `nodeProtocol`: `prefer-node-protocol`; `typeImports`: `consistent-type-imports`, `no-import-type-side-effects`.
- Remove! the convention names of `promises`
  Migrate: As above, except, under `engrenage/`:
  1. `asyncCallbacks`: `no-async-iterator-callback`, `no-async-promise-finally`.
  2. `awaitExpressions`: `no-await-expression-member`, `prefer-top-level-await`.
  3. `promiseAggregators`: `no-await-in-promise-methods`, `no-single-promise-in-promise-methods`, `no-unsafe-promise-all-settled-values`.
  4. `promiseConstruction`: `no-promise-executor-return`, `no-multiple-promise-resolver-calls`, `no-useless-promise-resolve-reject`, `prefer-promise-static-methods`.
- Remove! the convention names of `stylistic` on functions, files, names and control flow
  Migrate: As above, except, under `engrenage/`:
  1. `conditionals`: `no-else-return`, `no-unneeded-ternary`.
  2. `exhaustiveSwitches`: `switch-exhaustiveness-check`; `switches`: `switch-case-braces`, `no-fallthrough`.
  3. `fileLines`: `max-lines`; `functionLines`: `max-lines-per-function`.
  4. `functionDeclarations`: `prefer-function-declaration`, `adjacent-overload-signatures`, `unified-signatures`.
  5. `naming`: `naming-convention`; `voidReturns`: `no-confusing-void-expression`.
- Remove! the convention names of `stylistic` on values and types
  Migrate: As above, except, under `engrenage/`:
  1. `assertionStyle`: `consistent-type-assertions`, `no-inferrable-types`, `no-invalid-void-type`.
  2. `assignments`: `logical-assignment-operators`, `operator-assignment`; `objects`: `object-shorthand`, `prefer-object-spread`.
  3. `numericSeparators`: `numeric-separators-style`; `textEncodingCase`: `text-encoding-identifier-case`.
  4. `typeChecks`: `prefer-optional-chain`, `prefer-readonly`.
  5. `typeStyle`: `consistent-generic-constructors`, `method-signature-style`, `no-extraneous-class`, `prefer-function-type`, `prefer-type-literal-last`.
- Change! the presets of `eslint-plugin-import-x` to follow the lint option `recommended`, with every other upstream preset, instead of `imports`
  Migrate: Where `imports` is `false`, set `recommended: false` to drop every upstream preset, or turn the `import-x/` rules you refuse `off` in ESLint's `rules`.
- Remove! the slot `eslint.conventions` and `Engrenage.ConventionCategories`
  Migrate: Contribute an ESLint plugin holding the rules to `eslint.packs`, its `recommended` and `preferences` configs setting them, and drop augmentations of `ConventionCategories`.
- Remove! `defineConvention`, `defineReplacement`, `defineImportReplacement`, `defineGlobalReplacement` and `delegateRule` from `@auaust/engrenage/eslint`, with the types `Convention`, `ConventionEntry`, `Delegate`, `ReportDescriptor` and `RuleOptions`
  Migrate: Write each rule as an ESLint rule of a plugin in `eslint.packs`; take a rule's options and reports from ESLint's own types.
- Change upstream presets never to turn on a rule engrenage replaces, even where a project leaves its packs out
