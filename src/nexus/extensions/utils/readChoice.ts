import { isBoolean } from "@auaust/toolkit";
import { getOwn } from "@auaust/toolkit/object";

import { everyName } from "#nexus/extensions/constants";
import type { ExtensionChoice, SlotChoice } from "#nexus/extensions/types";

interface Verdict {
  readonly taken: boolean;
  /**
   * Whether the choice names the entry, instead of covering it with others.
   */
  readonly named: boolean;
}

function readSlotChoice(
  choice: SlotChoice | undefined,
  names: readonly string[],
): Verdict | undefined {
  if (choice === undefined) {
    return;
  }

  if (isBoolean(choice)) {
    return { taken: choice, named: false };
  }

  for (const key of [...names, everyName]) {
    const taken = getOwn(choice, key);

    if (taken !== undefined) {
      return { taken, named: key !== everyName };
    }
  }
}

/**
 * What `choice` states of the entry of `slot` going by `names`, the most precise
 * first; `undefined` when it does not cover it.
 */
export function readChoice(
  choice: ExtensionChoice | undefined,
  slot: string,
  names: readonly string[],
): Verdict | undefined {
  if (choice === undefined) {
    return;
  }

  if (isBoolean(choice)) {
    return { taken: choice, named: false };
  }

  return (
    readSlotChoice(getOwn(choice, slot), names) ??
    readSlotChoice(getOwn(choice, everyName), names)
  );
}
