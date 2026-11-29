import { isNonEmptyString } from "@auaust/toolkit";

import { isValidDescription } from "#project/config/utils/isValidDescription";
import type { Declaration } from "#project/config/types/Declaration";

export function isValidDeclaration(input: Declaration): boolean {
  return isNonEmptyString(input.type) && isValidDescription(input.description);
}
