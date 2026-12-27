import { freeze, toArray } from "@auaust/toolkit";
import { toDeduplicated } from "@auaust/toolkit/array";

import type { ReexportMode } from "#batiment/typescript/types";

export function listReexportModes(
  reexport: ReexportMode | readonly ReexportMode[],
): readonly ReexportMode[] {
  return freeze(toDeduplicated(toArray(reexport)));
}
