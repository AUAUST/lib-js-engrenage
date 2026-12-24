import { isString } from "@auaust/toolkit";
import { freeze, mapValues } from "@auaust/toolkit/object";

import type { DeclaredLabel } from "#metalbrain/planning/issues/labels/types";

const defaultColor = "f1f3f6";

/**
 * The labels `declared` in a config, each with its color, a neutral one
 * where it sets none.
 */
export function resolveLabels(
  declared: Readonly<
    Record<
      string,
      | string
      | { readonly description: string; readonly color?: string | undefined }
    >
  >,
): Readonly<Record<string, DeclaredLabel>> {
  return freeze(
    mapValues(declared, (label): DeclaredLabel => {
      return isString(label)
        ? freeze({ description: label, color: defaultColor })
        : freeze({
            description: label.description,
            color: label.color ?? defaultColor,
          });
    }),
  );
}
