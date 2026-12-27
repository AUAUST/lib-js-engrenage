import type { Extension } from "#project/config/types/Extension.ts";
import type { MissingSlotPackage } from "#project/config/types/MissingSlotPackage.ts";

/**
 * Slots as the installed package declaring them states them, or that package
 * when the project lacks it.
 */
export type PackageSlots =
  | { readonly slots: NonNullable<NonNullable<Extension["owns"]>["slots"]> }
  | { readonly missing: MissingSlotPackage };
