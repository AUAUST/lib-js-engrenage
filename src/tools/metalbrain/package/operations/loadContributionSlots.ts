import { map } from "@auaust/toolkit/array";

import { metalbrain } from "#constants";
import { RefusedMetalbrainError } from "#tools/metalbrain/package/errors/RefusedMetalbrainError.ts";
import { openMetalbrain } from "#tools/metalbrain/package/operations/openMetalbrain.ts";
import type { Extension, PackageSlots } from "#project/config";
import type { Directory } from "#types";

/**
 * What the metalbrain package installed in the project at `root` contributes
 * itself to the slots engrenage opens; nothing when its release cannot tell.
 */
async function loadOwnContributors(
  root: Directory,
): Promise<readonly Extension[]> {
  const { functions } = await openMetalbrain(root, ["listContributors"]);

  const contributors = (await functions?.listContributors()) ?? [];

  // @debt a contributor declined whole keeps what it gives to slots left out here, as planning's rule generator, since the registry tells refusals by entry
  return map(contributors, ({ contributes, ...contributor }): Extension => {
    const {
      "agents.instructions": instructions,
      "agents.sites": sites,
    } = contributes;

    return {
      ...contributor,
      contributes: {
        ...(instructions && { "agents.instructions": instructions }),
        ...(sites && { "agents.sites": sites }),
      },
    };
  });
}

/**
 * The `agents.instructions` slot, and the `agents.sites` one where it exists, as
 * the metalbrain package installed in the project at `root` declares them, naming
 * that package as their contract's owner, with its own contributors to them.
 *
 * @throws {Error} The installed package offers no slot engrenage reads.
 */
export async function loadContributionSlots(
  root: Directory,
): Promise<PackageSlots> {
  const {
    functions,
    refusal,
  } = await openMetalbrain(root, ["getContributionSlots"]);

  if (refusal !== undefined) {
    if (refusal.kind === "absent") {
      return {
        missing: { name: metalbrain, reads: "agent instructions" },
      };
    }

    throw new RefusedMetalbrainError(refusal);
  }

  const {
    "agents.instructions": instructions,
    "agents.sites": sites,
  }: Partial<
    Awaited<ReturnType<typeof functions.getContributionSlots>>
  > = await functions.getContributionSlots();

  return {
    slots: {
      ...(instructions && { "agents.instructions": instructions }),
      ...(sites && { "agents.sites": sites }),
    },
    extensions: await loadOwnContributors(root),
  };
}
