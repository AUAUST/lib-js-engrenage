import type { Symbol } from "typescript";

import type { SurfaceReach } from "#tools/eslint/types/SurfaceReach";

export interface SurfaceIndex {
  /**
   * Whether `symbol`, followed past aliases to its export symbol, is
   * exported at `reach`.
   */
  isExported(symbol: Symbol, reach: SurfaceReach): boolean;
}
