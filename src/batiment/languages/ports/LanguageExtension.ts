import type { LanguageSlots } from "#batiment/languages/types";
import type { ExtensionShape, SlotDeclaration } from "#nexus/extensions";

/**
 * A batiment language extension: the slots it owns, and the languages and
 * member fields it contributes, every one registered wherever the extension
 * is, with no activation.
 */
export interface LanguageExtension extends ExtensionShape<
  {
    readonly slots?: Readonly<Record<string, SlotDeclaration>>;
  },
  LanguageSlots,
  never
> {}
