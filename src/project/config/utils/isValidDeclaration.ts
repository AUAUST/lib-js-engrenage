import { isNonEmptyString } from "@auaust/toolkit";

import { isValidDescription } from "#project/config/utils/isValidDescription.ts";
import type { Declaration } from "#project/config/types/Declaration.ts";

export function isValidDeclaration(input: Declaration): boolean {
  return isNonEmptyString(input.type) && isValidDescription(input.description);
}
