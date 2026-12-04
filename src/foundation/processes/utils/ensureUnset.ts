import { toArray } from "@auaust/toolkit/array";

import { getOptionsEnd } from "#foundation/processes/utils/getOptionsEnd.ts";
import { isOptionOf } from "#foundation/processes/utils/isOptionOf.ts";

export function ensureUnset(
  args: string[],
  options: string | readonly string[],
) {
  const unset = toArray(options);

  for (let index = getOptionsEnd(args) - 1; index >= 0; index--) {
    if (isOptionOf(args[index], unset)) {
      args.splice(index, 1);
    }
  }
}
