import type { Symbol } from "typescript";

import type { SurfaceReach } from "#tools/eslint/types/SurfaceReach.ts";

/**
 * Answers which symbols a program exposes at each reach, collecting the exports
 * of package entries, domain indexes and modules once per program.
 */
export interface SurfaceIndex {
  /**
   * Whether `symbol`, followed past aliases to its export symbol, is
   * exported at `reach`.
   */
  isExported(symbol: Symbol, reach: SurfaceReach): boolean;
}
