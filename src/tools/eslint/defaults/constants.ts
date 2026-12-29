import { freeze } from "@auaust/toolkit";

/**
 * What one member of each kind a module declares is called, by kind.
 */
export const memberLabels = freeze({
  functions: "function",
  classes: "class",
  values: "value",
  types: "type",
} as const);
