import { isString } from "@auaust/toolkit";
import { startsWith } from "@auaust/toolkit/string";

export function isScopedName(name: unknown): name is `@${string}` {
  return isString(name) && startsWith(name, "@");
}
