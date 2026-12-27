import { join, some } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import type { JsonEdit } from "#foundation/json";

export function isLeftAlone(edit: JsonEdit, leftAlone: readonly string[]) {
  const path = join(edit.path, ".");

  return some(leftAlone, (alone) => {
    return path === alone || startsWith(path, `${alone}.`);
  });
}
