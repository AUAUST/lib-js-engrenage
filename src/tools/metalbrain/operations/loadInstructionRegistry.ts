import { cache } from "@auaust/toolkit/function";

import {
  createInstructionRegistry,
  type InstructionRegistry,
} from "#metalbrain/instructions";
import { loadMetalbrainFacts } from "#tools/metalbrain/operations/loadMetalbrainFacts.ts";
import type { LoadedConfig } from "#project/config";

async function buildRegistry(
  config: LoadedConfig,
): Promise<InstructionRegistry> {
  const { registry } = config.context;

  const [facts, applied] = await Promise.all([
    loadMetalbrainFacts(config),
    registry.contributions("agents.instructions", config),
  ]);

  const activeExtensions = new Set(applied.map(({ extension }) => extension));

  const registered = registry.registered("agents.instructions");

  return createInstructionRegistry({
    facts,
    contributions: registered.flatMap(({ entry, extension }) => {
      const active = activeExtensions.has(extension);

      if (extension.root === undefined) {
        if (!active) {
          return [];
        }

        throw new Error(
          `${extension.name} contributes the agent ${entry.kind} "${entry.name}" but declares no root shipping its body`,
        );
      }

      return {
        entry,
        origin: extension.root,
        active,
      };
    }),
  });
}

/**
 * The instruction registry of a loaded config, built once from metalbrain's
 * built-in entries and the `agents.instructions` contributions of its extensions,
 * each shipped under its extension's root and inactive with it.
 */
export const loadInstructionRegistry = cache(buildRegistry);
