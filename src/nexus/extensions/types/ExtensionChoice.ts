import type { SlotChoice } from "#nexus/extensions/types/SlotChoice.ts";

/**
 * What a project takes of an extension's contributions: all or none, or by slot,
 * `*` standing for the others.
 */
export type ExtensionChoice<Slot extends string = string> =
  | boolean
  | { readonly [Name in Slot | "*"]?: SlotChoice };
