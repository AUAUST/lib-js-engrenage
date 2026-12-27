import { join } from "@auaust/toolkit/array";

import type { CardinalityViolation } from "#batiment/structure/types";

export function renderCardinalityViolation({
  role,
  reason,
  files,
  globs,
}: CardinalityViolation): string {
  return reason === "unique"
    ? `\`${role}\` holds at most one file here; found ${join(files, ", ")}.`
    : `\`${role}\` requires a file here; add one matching ${join(globs, ", ")}.`;
}
