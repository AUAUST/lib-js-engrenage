import { isBoolean, isString } from "@auaust/toolkit";
import { includes } from "@auaust/toolkit/array";

import { globalScopes } from "#project/config/constants";
import { isValidDescription } from "#project/config/utils/isValidDescription";
import type { Definition } from "#project/config/types/Definition";

export function isValidDefinition(input: Definition): boolean {
  return (
    isBoolean(input.exact) &&
    (input.type === undefined || isString(input.type)) &&
    includes(globalScopes, input.scope) &&
    isValidDescription(input.description)
  );
}
