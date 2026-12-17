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

/**
 * Vite's `import.meta` types, without the client's asset modules and DOM events.
 */
export const viteImportMetaTypes = "vite/types/importMeta.d.ts";

/**
 * The Vite environment consumer that runs the code of each host, which decides
 * whether Vite replaces `process.env`; an isomorphic host has none.
 */
export const hostConsumers = freeze({
  browser: "client",
  node: "server",
} as const);
