import { createDefiner } from "#project/config/index";
import { createViteConfigFn } from "#tools/vite/operations/createViteConfigFn";

/**
 * Returns a Vite config function building the working directory's project config,
 * then merging the `test` option and `configs` over it in order, each resolved
 * with the loaded config and Vite's config env. `.at(root)` loads the project
 * holding `root` instead, a directory or file URL like `import.meta.url`.
 */
export const defineViteConfig = createDefiner(createViteConfigFn);
