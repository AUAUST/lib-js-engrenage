/**
 * Who owns the state an operation reads or writes: the running function (`own`),
 * its caller (`received`), an enclosing function it may run outside an invocation
 * of (`closure`), its unit alone (`unit-private`), its unit and the units
 * importing it (`unit-shared`), or anything else (`external`).
 */
export type EffectState =
  | "own"
  | "received"
  | "closure"
  | "unit-private"
  | "unit-shared"
  | "external";
