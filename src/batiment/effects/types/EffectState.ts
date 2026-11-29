/**
 * Owner of the state an operation touches: the running function, its caller,
 * an enclosing function (`closure`), its unit, its unit and importers
 * (`unit-shared`), or anything else.
 */
export type EffectState =
  | "own"
  | "received"
  | "closure"
  | "unit-private"
  | "unit-shared"
  | "external";
