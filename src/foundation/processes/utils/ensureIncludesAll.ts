import { isArray } from "@auaust/toolkit";

import { ensureAnyOf } from "#foundation/processes/utils/ensureAnyOf.ts";
import { ensureIncludes } from "#foundation/processes/utils/ensureIncludes.ts";

export function ensureIncludesAll(
  args: string[],
  options: readonly (string | readonly string[])[],
) {
  for (const option of options) {
    if (isArray(option)) {
      ensureAnyOf(args, option, option[0]);
    } else {
      ensureIncludes(args, option);
    }
  }
}
