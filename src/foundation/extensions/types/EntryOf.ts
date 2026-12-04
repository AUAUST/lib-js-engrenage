import type { EntryShape } from "#foundation/extensions/types/EntryShape.ts";
import type { ExtensionShape } from "#foundation/extensions/types/ExtensionShape.ts";
import type { SlotOf } from "#foundation/extensions/types/SlotOf.ts";

export type EntryOf<
  Extension extends ExtensionShape,
  Slot extends SlotOf<Extension>,
> = NonNullable<
  NonNullable<Extension["contributes"]>[Slot]
> extends readonly (infer Entry extends EntryShape)[]
  ? Entry
  : never;
