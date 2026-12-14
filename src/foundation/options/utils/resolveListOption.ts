import { difference, isNonEmptyArray } from "@auaust/toolkit/array";

import { isListAdjustment } from "#foundation/options/utils/isListAdjustment.ts";
import { toListItems } from "#foundation/options/utils/toListItems.ts";
import type { WarningReporter } from "#foundation/options/ports";
import type { ListOption, ManagedListOption } from "#foundation/options/types";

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

  if (!isListAdjustment(option)) {
    return warnDuplicates(toListItems(option), subject, reporter);
  }

  const base = defaults();
  const excluded = toListItems(option.exclude);

  const unmatched = difference(excluded, base);

  if (isNonEmptyArray(unmatched)) {
    reporter.warn(
      `${subject} excludes ${unmatched.join(", ")}, absent from its defaults`,
    );
  }

  return warnDuplicates(
    [
      ...toListItems(option.prepend),
      ...difference(base, excluded),
      ...toListItems(option.append),
    ],
    subject,
    reporter,
  );
}
