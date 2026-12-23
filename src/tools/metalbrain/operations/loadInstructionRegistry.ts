import { flatMap } from "@auaust/toolkit/array";
import { cache } from "@auaust/toolkit/function";

import {
  createInstructionRegistry,
  type InstructionRegistry,
} from "#metalbrain/instructions";
import { loadMetalbrainFacts } from "#tools/metalbrain/operations/loadMetalbrainFacts.ts";
import { resolveMetalbrainPackage } from "#tools/metalbrain/operations/resolveMetalbrainPackage.ts";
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

  const { root: ownRoot } = resolveMetalbrainPackage();

  const registered = registry.registered("agents.instructions");

  const refused = flatMap(
    registry.leftOut("agents.instructions"),
    ({ entry, extension: { root } }) => {
      return root === undefined
        ? []
        : [
            {
              entry,
              origin: root,
              active: false,
            },
          ];
    },
  );

  const taken = flatMap(registered, ({ entry, extension }) => {
    const active = activeExtensions.has(extension);

    if (extension.root === undefined) {
      if (!active) {
        return [];
      }

      throw new Error(
        `${extension.name} contributes the agent ${entry.kind} "${entry.name}" but declares no root shipping its body`,
      );
    }

    return [
      {
        entry,
        origin: extension.root,
        active,
        standing: (
          extension.when === undefined && extension.root.href === ownRoot.href
        ),
      },
    ];
  });

  return createInstructionRegistry({
    facts,
    contributions: [...taken, ...refused],
  });
}

/**
 * The instruction registry of a loaded config, built once from metalbrain's
 * built-in entries and the `agents.instructions` contributions of its extensions,
 * each shipped under its extension's root and inactive with it or once left out.
 */
export const loadInstructionRegistry = cache(buildRegistry);
