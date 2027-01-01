import { settlePreset, type LoadedConfig } from "#project/config";
import { defaultIgnores } from "#tools/prettier/constants";
import { createProjectPrettierIgnores } from "#tools/prettier/operations/createProjectPrettierIgnores.ts";
import type { IgnorePresets } from "#types";

/**
 * The presets of `.prettierignore`'s `@ignore` blocks: `defaults` with Prettier's
 * usual ignores, `project` with unformatted resources and generated files.
 */
export async function createPrettierignorePresets(
  config: LoadedConfig,
): Promise<IgnorePresets> {
  const project = await settlePreset(createProjectPrettierIgnores(config));

  return {
    defaults: () => defaultIgnores,
    project,
  };
}
