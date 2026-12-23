import { freeze } from "@auaust/toolkit/object";

/**
 * The merge of an option stating none: its highest layer replaces the others.
 */
export const replaced = freeze({ kind: "replace" } as const);

/**
 * Marks a validated object option only default layers set, so its declaration's
 * own default lies under it.
 */
export const layered: unique symbol = Symbol("layered");
