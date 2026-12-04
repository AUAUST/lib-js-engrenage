import { isBoolean, isString } from "@auaust/toolkit";
import { includes } from "@auaust/toolkit/array";

import { globalScopes } from "#project/config/constants.ts";
import { isValidDescription } from "#project/config/utils/isValidDescription.ts";
import type { Definition } from "#project/config/types/Definition.ts";

export function isValidDefinition(input: Definition): boolean {
  return (
    isBoolean(input.exact) &&
    (input.type === undefined || isString(input.type)) &&
    includes(globalScopes, input.scope) &&
    isValidDescription(input.description)
  );
}
