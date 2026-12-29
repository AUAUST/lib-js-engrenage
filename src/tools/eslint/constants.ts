import {
  array,
  custom,
  object,
  optional,
  record,
  strictObject,
  string,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze, isFunction, isPlainObject, isString } from "@auaust/toolkit";
import { flatMap } from "@auaust/toolkit/array";

import { eslint } from "#constants";
import type { PackEntry } from "#tools/eslint/ports";
import type {
  CoreRules,
  Rules,
  ScopeReference,
  TypescriptEslintRules,
  UnicornRules,
} from "#tools/eslint/types";
import type { IntegrationEntry } from "#tools/vscode/ports";
import type { File, Glob } from "#types";

/**
 * Matches every file at any depth below the directory it is joined to.
 */
export const anyFile = "**" satisfies Glob;

/**
 * Prefix of engrenage's settings key and of the names of the configs it builds.
 */
export const pluginName = "engrenage";

/**
 * The files type-aware rules check: those a tsconfig includes.
 */
export const typeAwareFiles = freeze([
  "files.code.published",
  "files.code.private",
  "files.tooling",
] as const);

/**
 * Prefix of the rules roles load, as `roles/<rule>`.
 */
export const rolesPluginName = "roles";

/**
 * Feature flags every ESLint run enables, from the CLI and the editor alike.
 */
export const eslintFlags = freeze([
  "unstable_native_nodejs_ts_config",
] as const);

/**
 * `eslintFlags` as ESLint command-line arguments.
 */
export const eslintFlagArguments = freeze(
  flatMap(eslintFlags, (flag) => {
    return ["--flag", flag];
  }),
);

// @debt mirrors the non-boolean options of ESLint 10.13.0 `lib/options.js`, which ESLint does not export
/**
 * ESLint command-line options taking the next argument as their value.
 */
export const eslintValueOptions = freeze([
  "--cache-file",
  "--cache-location",
  "--cache-strategy",
  "--concurrency",
  "--config",
  "-c",
  "--ext",
  "--fix-type",
  "--flag",
  "--format",
  "-f",
  "--global",
  "--ignore-pattern",
  "--max-warnings",
  "--output-file",
  "-o",
  "--parser",
  "--parser-options",
  "--plugin",
  "--print-config",
  "--report-unused-disable-directives-severity",
  "--report-unused-inline-configs",
  "--rule",
  "--stdin-filename",
  "--suppress-rule",
  "--suppressions-location",
] as const);

/**
 * ESLint command-line options whose effect spans the whole run, such as its
 * output or warning limit, which a run split by environment would apply
 * to each part apart.
 */
export const eslintRunWideOptions = freeze([
  "--env-info",
  "--format",
  "-f",
  "--help",
  "-h",
  "--init",
  "--inspect-config",
  "--max-warnings",
  "--mcp",
  "--output-file",
  "-o",
  "--print-config",
  "--stdin",
  "--stdin-filename",
  "--version",
  "-v",
] as const);

/**
 * Options making ESLint write the files it lints or one its runs share.
 */
export const eslintWritingOptions = freeze([
  "--cache",
  "--fix",
  "--prune-suppressions",
  "--suppress-all",
  "--suppress-rule",
] as const);

/**
 * The bytes one ESLint run may take: Node's default heap limit on a machine with
 * 16 GB of memory or more.
 */
export const eslintPartMemory = 4 * 1024 ** 3;

/**
 * Paths ESLint ignores without being told to, as globs.
 */
export const eslintDefaultIgnores = freeze([
  "**/node_modules/**",
  ".git/**",
] as const);

// @debt mirrors the files of ESLint 10.13.0 `lib/config/default-config.js`, which ESLint does not export
/**
 * Files ESLint lints without a config naming them, as globs.
 */
export const defaultLintedFiles = freeze([
  "**/*.js",
  "**/*.mjs",
  "**/*.cjs",
] as const);

/**
 * Settings key listing the rules set to `info`, which ESLint runs as warnings.
 */
export const infoRulesSetting = `${pluginName}/info-rules`;

/**
 * The `settings` key holding the indexes of the config objects applying to a file.
 */
export const appliedConfigsSetting = `${pluginName}/applied-configs`;

/**
 * ESLint core rule entries the recommended config sets over `eslint:recommended`.
 */
export const coreRules = freeze({
  "array-callback-return": "error",
  "default-case-last": "error",
  "no-cond-assign": "off",
  "no-extend-native": "error",
  "no-self-compare": "error",
  "no-unmodified-loop-condition": "error",
  "no-unreachable-loop": "error",
  "no-useless-rename": "error",
  "prefer-object-has-own": "error",
  "radix": "error",
} as const satisfies CoreRules);

/**
 * ESLint core rule entries the recommended config sets for test files.
 */
export const testRules = freeze({
  "no-constant-condition": "off",
} as const satisfies CoreRules);

/**
 * typescript-eslint rule entries the recommended config sets over its recommended
 * and stylistic configs.
 */
export const typescriptRules = freeze({
  "@typescript-eslint/ban-ts-comment": "info",
  "@typescript-eslint/no-empty-function": "off",
  "@typescript-eslint/no-empty-object-type": "off",
  "@typescript-eslint/no-explicit-any": "info",
  "@typescript-eslint/no-unsafe-function-type": "off",
  "@typescript-eslint/no-unused-vars": "off",
  "@typescript-eslint/consistent-indexed-object-style": "off",
} as const satisfies TypescriptEslintRules);

/**
 * typescript-eslint rule entries the type-aware config sets over its
 * type-checked rules.
 */
export const typescriptTypeAwareRules = freeze({
  "@typescript-eslint/no-base-to-string": "off",
  "@typescript-eslint/no-mixed-enums": "error",
  "@typescript-eslint/no-unnecessary-type-arguments": "info",
  "@typescript-eslint/no-unnecessary-type-assertion": "info",
  "@typescript-eslint/no-unsafe-argument": "off",
  "@typescript-eslint/no-unsafe-assignment": "off",
  "@typescript-eslint/no-unsafe-call": "off",
  "@typescript-eslint/no-unsafe-declaration-merging": "off",
  "@typescript-eslint/no-unsafe-enum-assignment": "off",
  "@typescript-eslint/no-unsafe-enum-comparison": "off",
  "@typescript-eslint/no-unsafe-function-type": "off",
  "@typescript-eslint/no-unsafe-member-access": "off",
  "@typescript-eslint/no-unsafe-return": "off",
  "@typescript-eslint/no-unsafe-type-assertion": "off",
  "@typescript-eslint/no-unsafe-unary-minus": "off",
  "@typescript-eslint/prefer-find": "error",
  "@typescript-eslint/prefer-includes": "error",
  "@typescript-eslint/prefer-promise-reject-errors": "off",
  "@typescript-eslint/prefer-string-starts-ends-with": "error",
  "@typescript-eslint/require-await": "info",
  "@typescript-eslint/restrict-template-expressions": "off",
  "@typescript-eslint/unbound-method": "off",
} as const satisfies TypescriptEslintRules);

/**
 * Upstream rules a preset turns on and engrenage replaces with its own, kept off
 * even where a project leaves engrenage's out.
 */
export const replacedRules = freeze({
  "@typescript-eslint/adjacent-overload-signatures": "off",
  "@typescript-eslint/await-thenable": "off",
  "@typescript-eslint/consistent-generic-constructors": "off",
  "@typescript-eslint/consistent-type-assertions": "off",
  "@typescript-eslint/no-floating-promises": "off",
  "@typescript-eslint/no-inferrable-types": "off",
  "@typescript-eslint/no-misused-promises": "off",
  "@typescript-eslint/no-redundant-type-constituents": "off",
  "@typescript-eslint/prefer-function-type": "off",
  "import-x/no-duplicates": "off",
  "no-fallthrough": "off",
  "prefer-const": "off",
} as const satisfies Rules);

/**
 * Unicorn rule entries the recommended config sets.
 */
export const unicornRules = freeze({
  "unicorn/better-dom-traversing": "info",
  "unicorn/new-for-builtins": "error",
  "unicorn/no-accessor-recursion": "error",
  "unicorn/no-array-fill-with-reference-type": "error",
  "unicorn/no-boolean-sort-comparator": "error",
  "unicorn/no-chained-comparison": "error",
  "unicorn/no-collection-bracket-access": "error",
  "unicorn/no-confusing-array-splice": "error",
  "unicorn/no-console-spaces": "info",
  "unicorn/no-constant-zero-expression": "error",
  "unicorn/no-declarations-before-early-exit": "error",
  "unicorn/no-double-comparison": "error",
  "unicorn/no-duplicate-if-branches": "error",
  "unicorn/no-duplicate-logical-operands": "error",
  "unicorn/no-duplicate-set-values": "error",
  "unicorn/no-error-property-assignment": "error",
  "unicorn/no-for-each": "error",
  "unicorn/no-for-loop": "error",
  "unicorn/no-impossible-length-comparison": "error",
  "unicorn/no-incomplete-accessor-override": "error",
  "unicorn/no-incorrect-query-selector": "info",
  "unicorn/no-incorrect-template-string-interpolation": "error",
  "unicorn/no-invalid-character-comparison": "error",
  "unicorn/no-invalid-dom-token": "info",
  "unicorn/no-invalid-fetch-options": "error",
  "unicorn/no-invalid-intl-options": "error",
  "unicorn/no-invalid-property-descriptor": "error",
  "unicorn/no-invalid-remove-event-listener": "info",
  "unicorn/no-invalid-response-options": "error",
  "unicorn/no-invalid-url-protocol-comparison": "error",
  "unicorn/no-invalid-well-known-symbol-methods": "error",
  "unicorn/no-late-current-target-access": "info",
  "unicorn/no-late-event-control": "info",
  "unicorn/no-lonely-if": "error",
  "unicorn/no-loop-iterable-mutation": "error",
  "unicorn/no-mismatched-map-key": "error",
  "unicorn/no-misrefactored-assignment": "error",
  "unicorn/no-new-array": "error",
  "unicorn/no-new-buffer": "error",
  "unicorn/no-object-as-default-parameter": "error",
  "unicorn/no-object-methods-with-collections": "error",
  "unicorn/no-optional-chaining-on-undeclared-variable": "error",
  "unicorn/no-prevent-default-in-passive-listener": "info",
  "unicorn/no-redundant-comparison": "error",
  "unicorn/no-return-array-push": "error",
  "unicorn/no-unnecessary-array-flat-depth": "error",
  "unicorn/no-unnecessary-array-flat-map": "error",
  "unicorn/no-unnecessary-array-splice-count": "error",
  "unicorn/no-unnecessary-boolean-comparison": "error",
  "unicorn/no-unnecessary-fetch-options": "error",
  "unicorn/no-unnecessary-global-this": "error",
  "unicorn/no-unnecessary-slice-end": "error",
  "unicorn/no-unnecessary-splice": "error",
  "unicorn/no-unnecessary-string-trim": "error",
  "unicorn/no-unsafe-string-replacement": "error",
  "unicorn/no-unused-builtin-method-return": "error",
  "unicorn/no-unused-iterator-helper": "error",
  "unicorn/no-url-in-search-params": "error",
  "unicorn/no-useless-boolean-cast": "error",
  "unicorn/no-useless-collection-argument": "error",
  "unicorn/no-useless-compound-assignment": "error",
  "unicorn/no-useless-concat": "error",
  "unicorn/no-useless-continue": "error",
  "unicorn/no-useless-delete-check": "error",
  "unicorn/no-useless-error-capture-stack-trace": "error",
  "unicorn/no-useless-fallback-in-spread": "error",
  "unicorn/no-useless-length-check": "error",
  "unicorn/no-useless-logical-operand": "error",
  "unicorn/no-useless-override": "error",
  "unicorn/no-useless-re-export": "error",
  "unicorn/no-useless-set-construction": "error",
  "unicorn/no-useless-spread": "error",
  "unicorn/no-useless-switch-case": "error",
  "unicorn/no-useless-template-literals": "error",
  "unicorn/no-using-resource-escape": "error",
  "unicorn/no-xor-as-exponentiation": "error",
  "unicorn/no-zero-fractions": "error",
  "unicorn/prefer-add-event-listener": "info",
  "unicorn/prefer-array-some": "error",
  "unicorn/prefer-boolean-return": "error",
  "unicorn/prefer-classlist-toggle": "info",
  "unicorn/prefer-combined-guards": "error",
  "unicorn/prefer-continue": "error",
  "unicorn/prefer-default-parameters": "error",
  "unicorn/prefer-dom-node-append": "info",
  "unicorn/prefer-dom-node-remove": "info",
  "unicorn/prefer-dom-node-text-content": "info",
  "unicorn/prefer-early-return": "error",
  "unicorn/prefer-export-from": "error",
  "unicorn/prefer-global-this": "error",
  "unicorn/prefer-hoisting-branch-code": "error",
  "unicorn/prefer-identifier-import-export-specifiers": "error",
  "unicorn/prefer-iterable-in-constructor": "error",
  "unicorn/prefer-keyboard-event-key": "info",
  "unicorn/prefer-logical-operator-over-ternary": "error",
  "unicorn/prefer-modern-dom-apis": "info",
  "unicorn/prefer-optional-catch-binding": "error",
  "unicorn/prefer-query-selector": "info",
  "unicorn/prefer-regexp-test": "error",
  "unicorn/prefer-set-has": "error",
  "unicorn/prefer-set-size": "error",
  "unicorn/prefer-simplified-conditions": "info",
  "unicorn/prefer-single-call": "error",
  "unicorn/prefer-string-raw": "error",
  "unicorn/prefer-string-replace-all": "error",
  "unicorn/prefer-string-slice": "error",
  "unicorn/prefer-structured-clone": "error",
  "unicorn/prefer-toggle-attribute": "info",
  "unicorn/prefer-type-error": "error",
  "unicorn/prefer-url-can-parse": "error",
  "unicorn/require-css-escape": "info",
  "unicorn/require-module-attributes": "error",
  "unicorn/require-number-to-fixed-digits-argument": "error",
  "unicorn/require-proxy-trap-boolean-return": "error",
  "unicorn/throw-new-error": "error",
} as const satisfies UnicornRules);

/**
 * The packs a project takes of a plugin without naming them: its rules reporting
 * mistakes, then its suggested style.
 */
export const defaultPacks: readonly string[] = freeze([
  "recommended",
  "preferences",
]);

/**
 * Ends the name of the pack holding the type-aware rules of the pack before it.
 */
export const typeCheckedSuffix = "-type-checked";

/**
 * Fields a pack may hold, `plugins` serving ESLint alone.
 */
export const packFields: readonly string[] = freeze([
  "name",
  "plugins",
  "rules",
]);

/**
 * File declaring the rule types of listed packages, beside the lint config.
 */
export const packRulesFile = ".config/eslint.d.ts" satisfies File;

/**
 * Validates an entry an extension contributes to the `eslint.packs` slot.
 */
export const packEntry: StandardSchemaV1<unknown, PackEntry> = object({
  specifier: optional(string()),
  ruleFiles: optional(
    record(
      string(),
      strictObject({
        files: optional(
          array(custom<ScopeReference>(isString, "Expected a file scope")),
        ),
        ignores: optional(
          array(custom<ScopeReference>(isString, "Expected a file scope")),
        ),
      }),
    ),
  ),
  rulesBeside: optional(
    record(
      string(),
      custom<Rules>(isPlainObject, "Expected an object of rule entries"),
    ),
  ),
  rulesByRole: optional(
    record(
      string(),
      custom<Rules>(isPlainObject, "Expected an object of rule entries"),
    ),
  ),
  load: custom<PackEntry["load"]>(isFunction, "Expected a load function"),
});

/**
 * File ESLint keeps suppressions in by default, at the project root.
 */
export const defaultSuppressionsFile = "eslint-suppressions.json" satisfies File;

// @debt the key of the index role repeats the one in `batiment/roles`, which a utility cannot import at runtime
/**
 * Role of a domain's `index` module.
 */
export const indexRole = "index";

/**
 * VS Code setup for ESLint: fixing problems on save, running with engrenage's
 * flags, and the project's rule customizations kept by rule.
 */
export const eslintIntegration = freeze({
  name: eslint,
  requires: [eslint],
  settings: {
    "editor.codeActionsOnSave": {
      "source.fixAll.eslint": "explicit",
      "source.organizeImports": "never",
      "source.sortImports": "never",
    },
    "eslint.codeActionsOnSave.mode": "problems",
    "eslint.options": {
      flags: [...eslintFlags],
    },
  },
  identifiers: {
    "eslint.rules.customizations": "rule",
  },
  extensions: ["dbaeumer.vscode-eslint"],
} as const) satisfies IntegrationEntry;
