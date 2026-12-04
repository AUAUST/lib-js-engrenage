import type { DerivedLayout } from "#batiment/structure/index.ts";

/**
 * The tree mirroring the counterpart environments, as the tests environment does.
 */
export const mirror: DerivedLayout = {
  nature: "derived",
  name: "mirror",
  from: "counterparts",
};
