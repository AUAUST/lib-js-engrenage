import { isPlainObject } from "@auaust/toolkit";

import { declarationKey } from "#project/config/constants";
import type { Declaration } from "#project/config/types/Declaration";

export function isDeclaration(input: unknown): input is Declaration {
  return isPlainObject(input) && input[declarationKey] === true;
}
