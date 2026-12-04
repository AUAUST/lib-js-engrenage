import { isPlainObject } from "@auaust/toolkit";

import { definitionKey } from "#project/config/constants.ts";
import type { Definition } from "#project/config/types/Definition.ts";

export function isDefinition(input: unknown): input is Definition {
  return isPlainObject(input) && input[definitionKey] === true;
}
