import type { FieldOwner } from "#batiment/languages/ports/FieldOwner.ts";

/**
 * Gives the value a contributed field holds on `role` from the one its declaration
 * resolved, set or defaulted.
 *
 * @throws {Error} When `role` cannot take the value, naming the role.
 */
export type FieldCompleter<Value = never> = (
  value: Value,
  role: FieldOwner,
) => unknown;
