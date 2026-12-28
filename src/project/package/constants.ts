import {
  custom,
  literal,
  object,
  optional,
  picklist,
  string,
  union,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze, isFunction } from "@auaust/toolkit";
import { values } from "@auaust/toolkit/object";

import type { ScriptCommand, ScriptSet } from "#project/package/ports";

/**
 * Name of the script building a scope, which `ci:build` runs.
 */
export const buildScript = "build";

/**
 * Manifest fields describing the package, in their canonical order.
 */
export const metadataFields = freeze([
  "$schema",
  "name",
  "version",
  "private",
  "description",
  "keywords",
  "homepage",
  "bugs",
  "repository",
  "funding",
  "license",
  "author",
  "contributors",
] as const);

/**
 * Manifest fields stating how the package's modules load and run, in their
 * canonical order.
 */
export const moduleFields = freeze([
  "type",
  "bin",
  "scripts",
  "imports",
  "exports",
  "main",
  "module",
  "types",
  "files",
  "workspaces",
] as const);

/**
 * Manifest fields listing dependencies, by kind.
 */
export const dependencyFields = freeze([
  "dependencies",
  "devDependencies",
  "optionalDependencies",
  "peerDependencies",
] as const);

/**
 * Manifest fields listing the dependencies installed with the package.
 */
export const installedDependencyFields = freeze([
  "dependencies",
  "optionalDependencies",
  "peerDependencies",
] as const);

/**
 * Manifest fields tuning how dependencies install, in their canonical order.
 */
export const dependencyOptionFields = freeze([
  "peerDependenciesMeta",
  "inlinedDependencies",
  "bundleDependencies",
  "overrides",
  "resolutions",
] as const);

/**
 * Manifest fields tools read their settings from.
 */
export const toolFields = freeze(["sideEffects", "prettier"] as const);

/**
 * Manifest fields pinning the package manager and runtimes the package needs.
 */
export const environmentFields = freeze([
  "packageManager",
  "engines",
  "devEngines",
] as const);

/**
 * Manifest fields applied only when publishing or installing with pnpm.
 */
export const publishingFields = freeze(["publishConfig", "pnpm"] as const);

/**
 * Canonical order of the manifest's top-level fields, by group.
 */
export const packageJsonPropertyOrder = freeze([
  ...metadataFields,
  ...moduleFields,
  ...dependencyFields,
  ...dependencyOptionFields,
  ...toolFields,
  ...environmentFields,
  ...publishingFields,
] as const);

/**
 * Version a package manifest created by init starts at.
 */
export const initialVersion = "0.0.0";

/**
 * License init gives a package, granting no rights.
 */
export const privateLicense = "UNLICENSED";

/**
 * Values the `visibility` option accepts.
 */
export const visibilities = freeze(["public", "private"] as const);

/**
 * npm publish access of each visibility.
 */
export const accessByVisibility = freeze({
  public: "public",
  private: "restricted",
} as const);

/**
 * Every npm publish access a visibility maps to.
 */
export const publishAccess = freeze(values(accessByVisibility));

/**
 * Module systems a manifest's `type` field selects.
 */
export const packageTypes = freeze(["module", "commonjs"] as const);

export { packageJsonFile } from "#constants";

/**
 * Validates the entries of the `package.scripts` slot: script commands
 * and script sets.
 */
export const scriptCommandEntry: StandardSchemaV1<
  unknown,
  ScriptCommand | ScriptSet
> = union([
  object({
    name: optional(string()),
    script: string(),
    stage: picklist(["main", "verify"]),
    load: custom<ScriptCommand["load"]>(isFunction, "Expected a load function"),
  }),
  object({
    name: optional(string()),
    stage: literal("main"),
    runner: string(),
    promise: literal("pnpm <name>"),
    load: custom<ScriptSet["load"]>(isFunction, "Expected a load function"),
  }),
]);
