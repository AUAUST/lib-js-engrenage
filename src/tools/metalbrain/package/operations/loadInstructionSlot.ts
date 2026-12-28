import { metalbrain } from "#constants";
import { RefusedMetalbrainError } from "#tools/metalbrain/package/errors/RefusedMetalbrainError.ts";
import { openMetalbrain } from "#tools/metalbrain/package/operations/openMetalbrain.ts";
import type { PackageSlots } from "#project/config";
import type { Directory } from "#types";

const slotName = "agents.instructions";

/**
 * The `agents.instructions` slot as the metalbrain package installed in the
 * project at `root` declares it, naming that package as its contract's owner.
 *
 * @throws {Error} The installed package offers no slot engrenage reads.
 */
export async function loadInstructionSlot(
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

  const { [slotName]: slot } = await functions.getContributionSlots();

  return {
    slots: { [slotName]: slot },
  };
}
