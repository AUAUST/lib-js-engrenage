import { isArray, isPlainObject } from "@auaust/toolkit";
import { difference, isNonEmptyArray } from "@auaust/toolkit/array";
import type { MaybeArray } from "@auaust/toolkit/types";

import type { WarningReporter } from "#foundation/options/ports/WarningReporter.ts";
import type { ListAdjustment } from "#foundation/options/types/ListAdjustment.ts";
import type { ListOption } from "#foundation/options/types/ListOption.ts";
import type { ManagedListOption } from "#foundation/options/types/ManagedListOption.ts";

function toItems<Item extends string>(
  value: MaybeArray<Item> | undefined,
): readonly Item[] {
  if (value === undefined) {
    return [];
  }

  return isArray(value) ? value : [value];
}

function isAdjustment<Item extends string>(
  option: ListOption<Item>,
): option is ListAdjustment<Item> {
  return isPlainObject(option);
}

function findDuplicates<Item extends string>(items: readonly Item[]): Item[] {
  const seen = new Set<Item>();
  const duplicates = new Set<Item>();

  for (const item of items) {
    if (seen.has(item)) {
      duplicates.add(item);
    }

    seen.add(item);
  }

  return [...duplicates];
}

function warnDuplicates<Item extends string>(
  items: readonly Item[],
  subject: string,
  reporter: WarningReporter,
): readonly Item[] {
  const duplicates = findDuplicates(items);

  if (isNonEmptyArray(duplicates)) {
    reporter.warn(`${subject} lists ${duplicates.join(", ")} more than once`);
  }

  return items;
}

/**
 * The defaults, the option's items, or the defaults it adjusts; warns through
 * `reporter` of duplicated items and excluded items the defaults lack.
 */
export function resolveListOption<Item extends string>(
  option: ListOption<Item> | undefined,
  defaults: () => readonly Item[],
  subject: string,
  reporter: WarningReporter,
): readonly Item[];
export function resolveListOption<Item extends string>(
  option: ManagedListOption<Item> | undefined,
  defaults: () => readonly Item[],
  subject: string,
  reporter: WarningReporter,
): readonly Item[] | false;
export function resolveListOption<Item extends string>(
  option: ManagedListOption<Item> | undefined,
  defaults: () => readonly Item[],
  subject: string,
  reporter: WarningReporter,
): readonly Item[] | false {
  if (option === false) {
    return false;
  }

  if (option === undefined || option === true) {
    return defaults();
  }

  if (!isAdjustment(option)) {
    return warnDuplicates(toItems(option), subject, reporter);
  }

  const base = defaults();
  const excluded = toItems(option.exclude);

  const unmatched = difference(excluded, base);

  if (isNonEmptyArray(unmatched)) {
    reporter.warn(
      `${subject} excludes ${unmatched.join(", ")}, absent from its defaults`,
    );
  }

  return warnDuplicates(
    [
      ...toItems(option.prepend),
      ...difference(base, excluded),
      ...toItems(option.append),
    ],
    subject,
    reporter,
  );
}
