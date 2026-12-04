import { isPlainObject } from "@auaust/toolkit";

import { declarationKey } from "#project/config/constants.ts";
import type { Declaration } from "#project/config/types/Declaration.ts";

export function isDeclaration(input: unknown): input is Declaration {
  return isPlainObject(input) && input[declarationKey] === true;
}
