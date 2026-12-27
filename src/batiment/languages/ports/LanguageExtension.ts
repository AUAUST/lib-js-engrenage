import type { ExtensionShape } from "@auaust/nexus/extensions";

import type { LanguageSlots } from "#batiment/languages/types";

/**
 * A batiment language extension: the slots it owns, and the languages and
 * member fields it contributes, every one registered wherever the extension
 * is, with no activation.
 */
export interface LanguageExtension extends ExtensionShape<
  LanguageSlots,
  object,
  never
> {}
