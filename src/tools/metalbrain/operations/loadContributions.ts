import { filterMap, flatMap } from "@auaust/toolkit/array";

import { listActiveExtensions } from "#tools/metalbrain/operations/listActiveExtensions.ts";
import { resolveMetalbrainPackage } from "#tools/metalbrain/operations/resolveMetalbrainPackage.ts";
import type { ContributedInstruction } from "#metalbrain/instructions";
import type { LoadedConfig } from "#project/config";

/**
 * What the extensions of a loaded config contribute to agents: the active ones'
 * package roots, and the `agents.instructions` entries, each shipped under its
 * extension's root and inactive with it or once left out.
 *
 * @throws {Error} When an active extension contributes one but declares no root.
 */
export async function loadContributions(config: LoadedConfig): Promise<{
  readonly packages: readonly URL[];
  readonly instructions: readonly ContributedInstruction[];
}> {
  const { registry } = config.context;

  const [active, applied] = await Promise.all([
    listActiveExtensions(config),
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

  return {
    packages: filterMap(active, ({ root }) => root),
    instructions: [...taken, ...refused],
  };
}
