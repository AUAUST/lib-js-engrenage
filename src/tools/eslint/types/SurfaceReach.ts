import type { surfaceReaches } from "#project/docs/constants";

/**
 * Where a symbol is exported from: a package entry, the `index` of the domain
 * declaring it, or the module declaring it.
 */
export type SurfaceReach = (typeof surfaceReaches)[number];
