import { freeze } from "@auaust/toolkit/object";

export { vite } from "#constants";

/**
 * Loads the Vite config through Node instead of Vite's bundled loader.
 */
export const nativeConfigLoader = freeze(["--configLoader", "native"] as const);

/**
 * Marks a config env under which a `defineViteConfig` config leaves out
 * its `test` option.
 */
export const testOptionSkipped = "engrenage:testOptionSkipped";
