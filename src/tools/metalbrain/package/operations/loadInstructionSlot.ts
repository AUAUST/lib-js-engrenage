import type { InstructionEntry } from "@auaust/metalbrain/instructions";
import type { SlotDeclaration } from "@auaust/nexus/extensions";

import { metalbrain } from "#constants";
import { findInstalledManifest } from "#foundation/data";
import { loadMetalbrain } from "#tools/metalbrain/package/operations/loadMetalbrain.ts";
import type { Directory } from "#types";

/**
 * The `agents.instructions` slot as the metalbrain package installed in the
 * project at `root` declares it; `undefined` when it is not installed.
 *
 * @throws {Error} The installed package declares no such slot.
 */
export async function loadInstructionSlot(
  root: Directory,
): Promise<SlotDeclaration<InstructionEntry> | undefined> {
  const manifest = findInstalledManifest(root, metalbrain, {
    selfReference: false,
  });

  if (manifest === undefined) {
    return;
  }

  const { instructionSlot }: {
    readonly instructionSlot?: SlotDeclaration<InstructionEntry>;
  } = await loadMetalbrain(root, "instructions/constants");

  // @debt the peer range still admits metalbrain 0.3.0, which declares no slot; raising it to the first release that does leaves this check without a case
  if (instructionSlot === undefined) {
    throw new Error(
      `${metalbrain}, installed at ${manifest}, exports no \`instructionSlot\`: upgrade it with @auaust/engrenage`,
    );
  }

  return instructionSlot;
}
