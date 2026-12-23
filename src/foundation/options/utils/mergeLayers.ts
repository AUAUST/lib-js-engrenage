import { isPlainObject } from "@auaust/toolkit";
import { getOwn, keys, record } from "@auaust/toolkit/object";

import { replaced } from "#foundation/options/constants";
import { getMemberMerge } from "#foundation/options/utils/getMemberMerge.ts";
import { mergeListLayers } from "#foundation/options/utils/mergeListLayers.ts";
import { takeObjects } from "#foundation/options/utils/takeObjects.ts";
import type { WarningReporter } from "#foundation/options/ports";
import type { LayerMerge } from "#foundation/options/types";

/**
 * The value `layers`, highest precedence first, give an option combining them by
 * `merge`; `undefined` layers set nothing.
 */
export function mergeLayers(
  merge: LayerMerge,
  layers: readonly unknown[],
  subject: string,
  reporter: WarningReporter,
): unknown {
  if (merge.kind === "reference") {
    return mergeLayers(merge.target(), layers, subject, reporter);
  }

  const set = layers.filter((layer) => layer !== undefined);

  if (merge.kind === "list") {
    return mergeListLayers(set, subject, reporter);
  }

  const [highest] = set;

  if (merge.kind === "replace" || set.length < 2 || !isPlainObject(highest)) {
    return highest;
  }

  const objects = takeObjects(set, (layer) => layer);
  const names = new Set(objects.flatMap((layer) => keys(layer)));

  return record(
    [...names].map((name) => {
      return [
        name,
        mergeLayers(
          getMemberMerge(merge, name) ?? replaced,
          objects.map((layer) => getOwn(layer, name)),
          `${subject}.${name}`,
          reporter,
        ),
      ] as const;
    }),
  );
}
