import { some } from "@auaust/toolkit/array";

import { getOptionsEnd } from "#foundation/processes/utils/getOptionsEnd.ts";
import { isOptionOf } from "#foundation/processes/utils/isOptionOf.ts";

export function hasOption(
  args: readonly string[],
  options: readonly string[],
): boolean {
  return some(args.slice(0, getOptionsEnd(args)), (arg) => {
    return isOptionOf(arg, options);
  });
}
