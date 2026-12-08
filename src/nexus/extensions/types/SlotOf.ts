import type { ExtensionShape } from "#nexus/extensions/types/ExtensionShape.ts";

export type SlotOf<Extension extends ExtensionShape> = keyof NonNullable<
  Extension["contributes"]
> &
  string;
