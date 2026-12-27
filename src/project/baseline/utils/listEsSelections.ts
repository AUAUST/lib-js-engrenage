import { join, last, toSorted } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import { baselineWidelyAvailableMonths } from "#project/baseline/constants";
import { editions as generatedEditions } from "#project/baseline/editions";
import { addMonths } from "#project/baseline/utils/addMonths.ts";
import { selectEsLibraries } from "#project/baseline/utils/selectEsLibraries.ts";

/**
 * Each distinct library list `selectEsLibraries` returns, with the first month
 * it applies from, in ascending order; the first entry starts at the earliest
 * snapshot with a selection.
 */
export function listEsSelections(
  editions: Readonly<
    Record<string, Readonly<Record<string, string | null>>>
  > = generatedEditions,
): readonly { from: string; lib: readonly string[] }[] {
  // @debt the candidate months are derived from the selection rule instead of from the selection itself, so a change to the rule must be mirrored here.
  const months = new Set<string>();

  for (const libraries of values(editions)) {
    for (const date of values(libraries)) {
      if (date === null) {
        continue;
      }

      const month = addMonths(date, baselineWidelyAvailableMonths).slice(0, 7);

      months.add(month);
      months.add(addMonths(`${month}-01`, 1).slice(0, 7));
    }
  }

  const selections: { from: string; lib: readonly string[] }[] = [];

  for (const from of toSorted(months)) {
    const library = selectEsLibraries(from, editions);
    const previous = last(selections)?.lib;

    if (library !== undefined && join(library) !== join(previous)) {
      selections.push({ from, lib: library });
    }
  }

  return selections;
}
