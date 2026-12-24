import { flatMap } from "@auaust/toolkit/array";

import type {
  ContributedInstruction,
  InstructionSlot,
} from "#metalbrain/instructions/types";

/**
 * Every instruction `registry` holds, each shipped under its extension's root,
 * inactive with it in `scope` or once left out.
 *
 * @throws {Error} An active extension contributes one but declares no root.
 */
export async function listContributedInstructions<Scope>(
  registry: InstructionSlot<Scope>,
  {
    scope,
    ownRoot,
  }: {
    /**
     * What extensions are active in.
     */
    readonly scope: Scope;
    /**
     * Root of the package shipping metalbrain's own instructions.
     */
    readonly ownRoot: URL;
  },
): Promise<readonly ContributedInstruction[]> {
  const applied = await registry.contributions("agents.instructions", scope);

  const activeExtensions = new Set(applied.map(({ extension }) => extension));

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

  return [...taken, ...refused];
}
