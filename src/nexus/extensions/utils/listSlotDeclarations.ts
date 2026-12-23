import { flatMap } from "@auaust/toolkit/array";
import { entries, getOwn } from "@auaust/toolkit/object";

import type { ExtensionShape, SlotDeclaration } from "#nexus/extensions/types";

/**
 * The slots `extensions` own under `slotKind`, each with its declaration.
 */
export function listSlotDeclarations(
  extensions: readonly ExtensionShape[],
  slotKind: string,
): readonly (readonly [slot: string, declaration: SlotDeclaration])[] {
  return flatMap(extensions, ({ owns = {} }) => {
    // @debt `ExtensionShape` types `owns` as `object`, so its slot declarations are read through a cast
    const slots = (
      (getOwn(owns, slotKind) ?? {}) as Readonly<
        Record<string, SlotDeclaration>
      >
    );

    return entries(slots);
  });
}
