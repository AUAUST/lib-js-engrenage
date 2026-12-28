import { loadMetalbrain } from "#tools/metalbrain/package";
import type { PackPluginFactory } from "#tools/eslint";

/**
 * Metalbrain's ESLint plugin as `eslint.packs` takes it.
 */
export const createLintPlugin: PackPluginFactory = async ({ context }) => {
  const {
    loadLintPlugin,
  } = await loadMetalbrain(context.root, ["loadLintPlugin"]);

  return loadLintPlugin();
};
