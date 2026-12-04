import { freeze } from "@auaust/toolkit/object";

/**
 * `package.json` fields the build resolves a dependency's entry from, in order.
 */
export const mainFields = freeze(["module", "main"] as const);

/**
 * Build plugin removing the namespace objects bundling leaves empty.
 */
export const emptyNamespaces = "empty-namespaces";

/**
 * Build plugin importing another package entry by its public specifier instead
 * of bundling a copy of it.
 */
export const entrySelfReferences = "entry-self-references";

/**
 * Build plugins the `plugins` option may turn off.
 */
export const pluginNames = freeze([
  emptyNamespaces,
  entrySelfReferences,
] as const);

/**
 * Extension of each built module, which a command's `bin` path ends with.
 */
export const builtExtension = ".mjs";

export { project as pluginPrefix, tsdown } from "#constants";

export { buildSourcesFile } from "#project/build/constants.ts";
