import { custom, object, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { isFunction } from "@auaust/toolkit";
import { freeze } from "@auaust/toolkit/object";

import type { FormatterEntry } from "#project/format/ports";
import type { Conventions } from "#project/format/types";

/**
 * Default formatting conventions, which the `format` section overrides.
 */
export const conventions: Readonly<Conventions> = freeze({
  indent: "spaces",
  indentWidth: 2,
  lineWidth: 80,
  quotes: "double",
  semicolons: true,
  trailingCommas: "all",
  endOfLine: "lf",
});

/**
 * Default caps on function complexity and function and module length, which the
 * `format` section overrides.
 */
export const complexityLimits = freeze({
  cognitiveComplexity: 20, // @debt target is 15 max
  functionLines: 125, // @debt target is 100
  fileLines: 350,
} as const);

/**
 * Groups splitting a generated barrel's exports, in the order they appear.
 */
export const exportGroups = freeze([
  freeze({
    name: "value-export",
    typeOnly: false,
    wildcard: false,
  }),
  freeze({
    name: "type-export",
    typeOnly: true,
    wildcard: false,
  }),
  freeze({
    name: "value-wildcard-export",
    typeOnly: false,
    wildcard: true,
  }),
  freeze({
    name: "type-wildcard-export",
    typeOnly: true,
    wildcard: true,
  }),
] as const);

// @debt maps conventions onto jsonc-parser input, yet JSON has no tool domain to map at its boundary; thirteen callers import it and pass it on, so JSON files ignore the configurable `format` section
/**
 * Indentation jsonc-parser edits apply, following the default conventions.
 */
export const jsonIndentation = freeze({
  insertSpaces: conventions.indent === "spaces",
  tabSize: conventions.indentWidth,
} as const);

/**
 * Shape of a `format.formatters` contribution: a named loader of the formatter
 * a package provides.
 */
export const formatterEntry: StandardSchemaV1<
  unknown,
  FormatterEntry
> = object({
  name: string(),
  package: string(),
  load: custom<FormatterEntry["load"]>(isFunction, "Expected a load function"),
});
