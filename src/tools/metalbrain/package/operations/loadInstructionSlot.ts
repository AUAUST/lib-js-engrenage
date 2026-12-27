import type { SlotDeclaration } from "@auaust/nexus/extensions";

import { metalbrain, packageJsonFile } from "#constants";
import { findInstalledPackage } from "#foundation/data";
import { resolve } from "#foundation/filesystem";
import { loadMetalbrain } from "#tools/metalbrain/package/operations/loadMetalbrain.ts";
import type { PackageSlots } from "#project/config";
import type { InstructionSlotEntry } from "#tools/metalbrain/types";
import type { Directory } from "#types";

/**
 * The `agents.instructions` slot as the metalbrain package installed in the
 * project at `root` declares it, naming that package as its contract's owner.
 *
 * @throws {Error} The installed package declares no such slot.
 */
export async function loadInstructionSlot(
  root: Directory,
): Promise<PackageSlots> {
  const installed = await findInstalledPackage(metalbrain, {
    root,
    source: resolve(root, packageJsonFile),
    selfReference: false,
  });

  if (installed === undefined) {
    return {
      missing: { name: metalbrain, reads: "agent instructions" },
    };
  }

  const { version } = installed;

  const { instructionSlot }: {
    readonly instructionSlot?: SlotDeclaration<InstructionSlotEntry>;
  } = await loadMetalbrain(root, "instructions/constants");

  if (instructionSlot === undefined) {
    throw new Error(
      `${metalbrain} ${version}, installed in ${root}, exports no \`instructionSlot\`: upgrade it with @auaust/engrenage`,
    );
  }

  return {
    slots: {
      "agents.instructions": {
        ...instructionSlot,
        package: { name: metalbrain, version },
      },
    },
  };
}
