import {
  listContributedInstructions,
  listContributingPackages,
  type ContributedInstruction,
} from "#metalbrain/instructions";
import { planningInstructions } from "#metalbrain/planning/constants";
import { listActiveExtensions } from "#tools/metalbrain/operations/listActiveExtensions.ts";
import { resolveMetalbrainPackage } from "#tools/metalbrain/operations/resolveMetalbrainPackage.ts";
import type { ContributingPackage } from "#metalbrain/facts";
import type { LoadedConfig } from "#project/config";

/**
 * What the extensions of a loaded config contribute to agents: the active ones'
 * packages, and the `agents.instructions` entries, each shipped under its
 * extension's root and inactive with it or once left out.
 *
 * @throws {Error} When an active extension contributes one but declares no root.
 */
export async function loadContributions(config: LoadedConfig): Promise<{
  readonly packages: readonly ContributingPackage[];
  readonly instructions: readonly ContributedInstruction[];
}> {
  const { root } = resolveMetalbrainPackage();

  const [active, instructions, { planning }] = await Promise.all([
    listActiveExtensions(config),
    listContributedInstructions(config.context.registry, {
      scope: config,
      ownRoot: root,
    }),
    config.resolve("github"),
  ]);

  return {
    packages: listContributingPackages(active),
    instructions: [
      ...instructions,
      ...planningInstructions.map((entry) => {
        return {
          entry,
          origin: root,
          active: planning,
          standing: true,
        };
      }),
    ],
  };
}
