import type { reexportModes } from "#batiment/typescript/constants";

/**
 * How a generated root entry re-exports a role's barrel or a domain: `namespace`
 * under its name, `flat` spreading its names among the root's.
 *
 * @experimental
 */
export type ReexportMode = (typeof reexportModes)[number];
