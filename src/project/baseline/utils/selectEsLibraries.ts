import { every, filter, flatMap, map } from "@auaust/toolkit/array";
import { entries, values } from "@auaust/toolkit/object";

import { editions as generatedEditions } from "#project/baseline/editions";
import { qualifiesAtSnapshot } from "#project/baseline/utils/qualifiesAtSnapshot.ts";

/**
 * ES libraries widely available at `snapshot`: the latest edition whose libraries
 * all qualify, then each qualifying library of later editions, in order;
 * `undefined` when the first edition fails.
 */
export function selectEsLibraries(
  snapshot: string,
  editions: Readonly<
    Record<string, Readonly<Record<string, string | null>>>
  > = generatedEditions,
): readonly string[] | undefined {
  const list = entries(editions);

  let base = -1;

  for (const [position, [, libraries]] of list.entries()) {
    if (
      !every(values(libraries), (date) => {
        return qualifiesAtSnapshot(date, snapshot);
      })
    ) {
      break;
    }

    base = position;
  }

  const baseEdition = list[base];

  if (baseEdition !== undefined) {
    return [
      baseEdition[0],
      ...flatMap(list.slice(base + 1), ([, libraries]) => {
        return map(
          filter(entries(libraries), ([, date]) => {
            return qualifiesAtSnapshot(date, snapshot);
          }),
          ([name]) => name,
        );
      }),
    ];
  }
}
