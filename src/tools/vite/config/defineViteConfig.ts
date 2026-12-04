import { createDefiner } from "#project/config/index.ts";
import { createViteConfigFn } from "#tools/vite/operations/createViteConfigFn.ts";

/**
 * Returns a Vite config function building the config of the working directory's
 * scope, then merging the `test` option and `configs` over it in order, each
 * resolved with the loaded config and Vite's config env. `.at(root)` loads the
 * scope holding `root` instead, a directory or file URL like `import.meta.url`.
 */
export const defineViteConfig = createDefiner(createViteConfigFn, {
  scoped: true,
});
