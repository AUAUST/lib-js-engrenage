import { find, includes, indexOf, some } from "@auaust/toolkit/array";
import { entries, keys } from "@auaust/toolkit/object";

import { editions as generatedEditions } from "#project/baseline/editions";

// @debt the `editions` parameter type is repeated in three modules, and an edition key in the selection is assumed to be its base.
/**
 * Whether `selection` lists `library`, an ES library or edition name, or an
 * edition at or after the one holding it; `false` for a name no edition holds.
 */
export function includesEsLibrary(
  selection: readonly string[],
  library: string,
  editions: Readonly<
    Record<string, Readonly<Record<string, string | null>>>
  > = generatedEditions,
): boolean {
  if (includes(selection, library)) {
    return true;
  }

  const names = keys(editions);

  const edition = find(entries(editions), ([name, libraries]) => {
    return name === library || library in libraries;
  })?.[0];

  if (edition === undefined) {
    return false;
  }

  return some(selection, (name) => {
    return (
      includes(names, name) && indexOf(names, name) >= indexOf(names, edition)
    );
  });
}
