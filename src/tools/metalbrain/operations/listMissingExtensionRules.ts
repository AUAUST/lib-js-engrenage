import { getMissingRuleTemplates } from "#metalbrain/instructions/index.ts";
import { loadFragmentRenderer } from "#tools/metalbrain/operations/loadFragmentRenderer.ts";
import { loadInstructionRegistry } from "#tools/metalbrain/operations/loadInstructionRegistry.ts";
import type { LoadedConfig } from "#project/config/index.ts";

/**
 * The default rule templates extensions contribute or conditions gate that the
 * project has not installed, which only init and `agents rules add` install.
 */
export async function listMissingExtensionRules(config: LoadedConfig) {
  const [instructions, renderer] = await Promise.all([
    loadInstructionRegistry(config),
    loadFragmentRenderer(config),
  ]);

  const templates = await getMissingRuleTemplates({
    filesystem: config.context.filesystem,
    instructions,
    renderer,
  });

  return templates.filter(({ default: isDefault, conditional }) => {
    return isDefault && conditional;
  });
}
