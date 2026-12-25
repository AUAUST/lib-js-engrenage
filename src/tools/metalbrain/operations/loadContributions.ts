import {
  listContributedInstructions,
  listContributingPackages,
  type ContributedInstruction,
} from "#metalbrain/instructions";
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
  const [active, instructions] = await Promise.all([
    listActiveExtensions(config),
    listContributedInstructions(config.context.registry, {
      scope: config,
      ownRoot: resolveMetalbrainPackage().root,
    }),
  ]);

  return {
    packages: listContributingPackages(active),
    instructions,
  };
}
