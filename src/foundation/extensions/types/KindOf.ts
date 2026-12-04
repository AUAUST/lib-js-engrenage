import type { ExtensionShape } from "#foundation/extensions/types/ExtensionShape.ts";

export type KindOf<Extension extends ExtensionShape> = keyof NonNullable<
  Extension["owns"]
> &
  string;
