/**
 * Why lint cannot prove a charge: `escape`, run by code a tagged function
 * creates; `pass`, a callable passed uninvoked; `hidden`, a write to state a
 * call result or reassignment hides.
 */
export type EffectHint = "escape" | "pass" | "hidden";
