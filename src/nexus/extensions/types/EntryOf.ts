import type { EntryShape } from "#nexus/extensions/types/EntryShape.ts";
import type { ExtensionShape } from "#nexus/extensions/types/ExtensionShape.ts";
import type { SlotOf } from "#nexus/extensions/types/SlotOf.ts";

export type EntryOf<
  Extension extends ExtensionShape,
  Slot extends SlotOf<Extension>,
> = NonNullable<
  NonNullable<Extension["contributes"]>[Slot]
> extends readonly (infer Entry extends EntryShape)[]
  ? Entry
  : never;
