import type { MaybePromise } from "@auaust/toolkit/types";

import type { StructureNode } from "#batiment/structure/index";
import type { LoadedConfig } from "#project/config/index";
import type { BarrelExport } from "#tools/typescript/types/BarrelExport";

/**
 * Returns the exports a barrel renders for `node`, given those found so far: its
 * modules' and re-exports, or the previous resolver's result.
 *
 * @experimental
 */
export type BarrelExportsResolver = (
  node: StructureNode,
  exports: readonly BarrelExport[],
  config: LoadedConfig,
) => MaybePromise<readonly BarrelExport[]>;
