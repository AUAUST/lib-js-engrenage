import { createDefiner } from "#project/config";
import { createViteConfigFn } from "#tools/vite/operations/createViteConfigFn.ts";

/**
 * Returns a Vite config function for the working directory's scope, merging the
 * `test` option, then `configs`, over it, each resolved with the loaded config
 * and Vite's env. `.at(root)` loads the scope holding `root`, a directory or
 * file URL. A dev server restarts when a file the config read changes.
 */
export const defineViteConfig = createDefiner(createViteConfigFn, {
  scoped: true,
  current: true,
});
