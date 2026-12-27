import { array, custom, object, optional, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { isFunction, isPlainObject } from "@auaust/toolkit";
import { freeze } from "@auaust/toolkit/object";

import { engrenage, prettier } from "#constants";
import { lockfileIgnores } from "#tools/git/constants";
import type { PrettierPlugin } from "#tools/prettier/ports";
import type { Options } from "#tools/prettier/types";
import type { IntegrationEntry } from "#tools/vscode/ports";
import type { GlobGroup, Globs } from "#types";

/**
 * Prettier options no convention derives, alike in every project, applied before
 * the project's own options.
 */
export const fixedOptions = freeze({
  arrowParens: "always",
  bracketSameLine: true,
  bracketSpacing: true,
  checkIgnorePragma: true,
  embeddedLanguageFormatting: "auto",
  htmlWhitespaceSensitivity: "css",
  insertPragma: false,
  jsxSingleQuote: false,
  objectWrap: "preserve",
  proseWrap: "preserve",
  quoteProps: "consistent",
  requirePragma: false,
  singleAttributePerLine: false,
  vueIndentScriptAndStyle: false,
} as const satisfies Options);

/**
 * Value of `package.json`'s `prettier` field pointing Prettier at
 * engrenage's config.
 */
export const presetSpecifier = `${engrenage}/prettier/config` as const;

/**
 * Title of the `.prettierignore` group listing generated files.
 */
export const codegenTitle = "Codegen";

/**
 * Groups the `defaults` block of `.prettierignore` holds.
 */
export const defaultIgnores = freeze([
  lockfileIgnores,
] as const) satisfies readonly GlobGroup[];

/**
 * Paths Prettier ignores on its own, left out of `.prettierignore`.
 */
export const prettierDefaultIgnores = freeze([
  ".git",
  ".jj",
  ".sl",
  ".svn",
  ".hg",
  "node_modules",
] as const) satisfies Globs;

/**
 * Shape of each entry contributed to the `prettier.plugins` slot: a named plugin
 * loader, with the files it formats and its options.
 */
export const prettierPluginEntry: StandardSchemaV1<
  unknown,
  PrettierPlugin
> = object({
  name: string(),
  files: optional(array(string())),
  options: optional(
    custom<Options>(isPlainObject, "Expected Prettier options"),
  ),
  load: custom<PrettierPlugin["load"]>(isFunction, "Expected a load function"),
});

export { prettier } from "#constants";

/**
 * VS Code setup for Prettier: formatting on save with the project's config only.
 */
export const prettierIntegration = freeze({
  name: prettier,
  requires: [prettier],
  settings: {
    "editor.defaultFormatter": "esbenp.prettier-vscode",
    "editor.formatOnSave": true,
    "prettier.requireConfig": true,
  },
  extensions: ["esbenp.prettier-vscode"],
} as const) satisfies IntegrationEntry;
