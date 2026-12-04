import { array, function_, looseObject, optional, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze } from "@auaust/toolkit/object";

import { engrenage } from "#constants";
import { lockfileIgnores } from "#tools/git/constants.ts";
import type { Options } from "#tools/prettier/types/Options.ts";
import type { GlobGroup } from "#types/GlobGroup.ts";
import type { Globs } from "#types/Globs.ts";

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
 * Former `prettier` field value, which sync rewrites to `presetSpecifier`.
 */
export const replacedPresetSpecifier = `${engrenage}/prettier` as const;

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

// @debt typed as StandardSchemaV1 to pass auaust/readonly-constants, erasing the validator's output type
/**
 * Shape of each entry contributed to the `prettier.plugins` slot: a named plugin
 * loader, with the files it formats and its options.
 */
export const prettierPluginEntry: StandardSchemaV1 = looseObject({
  name: string(),
  files: optional(array(string())),
  options: optional(looseObject({})),
  load: function_(),
});

export { prettier } from "#constants";
