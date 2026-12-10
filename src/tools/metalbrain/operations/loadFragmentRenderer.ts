import { cache } from "@auaust/toolkit/function";

import {
  bindAgentFillers,
  type FragmentRenderer,
} from "#metalbrain/instructions";
import { createFragmentRenderer } from "#metalbrain/runtimes/adapters/createFragmentRenderer.ts";
import { loadInstructionRegistry } from "#tools/metalbrain/operations/loadInstructionRegistry.ts";
import { loadMetalbrainFacts } from "#tools/metalbrain/operations/loadMetalbrainFacts.ts";
import type { LoadedConfig } from "#project/config";

async function buildRenderer(config: LoadedConfig): Promise<FragmentRenderer> {
  const [facts, instructions, contributions] = await Promise.all([
    loadMetalbrainFacts(config),
    loadInstructionRegistry(config),
    config.context.registry.contributions("agents.fillers", config),
  ]);

  return createFragmentRenderer({
    facts,
    instructions,
    fillers: bindAgentFillers(contributions, config),
    filesystem: config.context.filesystem,
  });
}

/**
 * The renderer of agent instruction fragments, built once per loaded config from
 * its manifest, its instruction registry and its contributed fillers bound to it.
 */
export const loadFragmentRenderer = cache(buildRenderer);
