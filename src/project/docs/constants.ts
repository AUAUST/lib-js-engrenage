import { custom, object, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { isFunction } from "@auaust/toolkit";
import { freeze } from "@auaust/toolkit/object";

import type { TagSetEntry } from "#project/docs/ports";

/**
 * Shape of a `docs.tags` contribution: a named loader of the tag
 * declarations it adds.
 */
export const tagSetEntry: StandardSchemaV1<unknown, TagSetEntry> = object({
  name: string(),
  load: custom<TagSetEntry["load"]>(isFunction, "Expected a load function"),
});

/**
 * Reaches naming one fixed surface: a package entry, a domain's index or a module.
 */
export const surfaceReaches = freeze(["package", "domain", "module"] as const);

/**
 * Every reach a tier may set; `surface` reads as `package` in a published package
 * and `domain` in a private one.
 */
export const docReaches = freeze([...surfaceReaches, "surface"] as const);

/**
 * Severities a tier may report a missing doc at, `off` reporting none.
 */
export const docRequirements = freeze(["off", "info", "warn"] as const);

/**
 * Tier of contract roles, the only one requiring member docs.
 */
export const specDocTier = "spec";

/**
 * Tier of the modules whose role names none, and of those in no role.
 */
export const standardDocTier = "standard";

/**
 * Default budget of each tier, which the `docs.budgets` option overrides.
 */
export const docBudgets = freeze({
  [specDocTier]: freeze({
    declaration: 100,
    member: 50,
    require: "warn",
    reach: "module",
  }),
  [standardDocTier]: freeze({
    declaration: 50,
    member: 25,
    require: "info",
    reach: "surface",
  }),
  helper: freeze({
    declaration: 30,
    member: 20,
    require: "info",
    reach: "surface",
  }),
} as const);

/**
 * Default factor of its cap past which an over-cap doc reports `warn`.
 */
export const docOverrun = 2;
