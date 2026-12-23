import { isArray, isBoolean, isPlainObject, isString } from "@auaust/toolkit";
import { difference, toDeduplicated } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { resolveListOption } from "#foundation/options/utils/resolveListOption.ts";
import { toListItems } from "#foundation/options/utils/toListItems.ts";
import type { WarningReporter } from "#foundation/options/ports";
import type {
  ListAdjustment,
  ManagedListOption,
} from "#foundation/options/types";

const adjustmentKeys = new Set(["prepend", "append", "exclude"]);

function isItems(value: unknown): value is string | string[] {
  return isString(value) || isArray(value);
}

function isListOption(value: unknown): value is ManagedListOption<string> {
  return (
    isBoolean(value) ||
    isItems(value) ||
    (isPlainObject(value) &&
      entries(value).every(([key, items]) => {
        return (
          adjustmentKeys.has(key) && (items === undefined || isItems(items))
        );
      }))
  );
}

// @debt an item `higher` excludes that `lower` adds and the base also holds stays in the base, since the composed exclusion omits it to avoid warning that the base lacks it
function composeAdjustments(
  higher: ListAdjustment<string>,
  lower: ListAdjustment<string>,
): ListAdjustment<string> {
  const excluded = toListItems(higher.exclude);
  const prepended = toListItems(lower.prepend);
  const appended = toListItems(lower.append);

  return {
    prepend: [
      ...toListItems(higher.prepend),
      ...difference(prepended, excluded),
    ],
    append: [...difference(appended, excluded), ...toListItems(higher.append)],
    exclude: toDeduplicated([
      ...toListItems(lower.exclude),
      ...difference(excluded, [...prepended, ...appended]),
    ]),
  };
}

/**
 * The adjustments of a list option's `layers`, highest first, over the nearest
 * full list; a value no list option takes is returned for validation to reject.
 */
export function mergeListLayers(
  layers: readonly unknown[],
  subject: string,
  reporter: WarningReporter,
): unknown {
  let adjustment: ListAdjustment<string> | undefined;

  for (const layer of layers) {
    if (!isListOption(layer)) {
      return layer;
    }

    if (layer === true) {
      continue;
    }

    if (layer === false) {
      return adjustment ?? layer;
    }

    if (isItems(layer)) {
      return adjustment === undefined
        ? layer
        : resolveListOption(
            adjustment,
            () => toListItems(layer),
            subject,
            reporter,
          );
    }

    adjustment = adjustment === undefined
      ? layer
      : composeAdjustments(adjustment, layer);
  }

  return adjustment ?? layers[0];
}
