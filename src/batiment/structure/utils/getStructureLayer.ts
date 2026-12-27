import { indexOf } from "@auaust/toolkit/array";

import { fallbackLayer } from "#batiment/structure/constants";

export function getStructureLayer(
  name: string,
  layers: readonly string[] | undefined,
) {
  if (layers === undefined) {
    return;
  }

  const index = indexOf(layers, name);
  const fallback = indexOf(layers, fallbackLayer);

  return index === -1 ? (fallback === -1 ? undefined : fallback) : index;
}
