import { filter, join } from "@auaust/toolkit/array";
import { raw } from "@auaust/toolkit/string";

import { renderDebtNote } from "#batiment/structure/utils/renderDebtNote.ts";

export function renderPurpose({
  purpose,
  debt,
}: {
  purpose: string | undefined;
  debt: string | undefined;
}): string {
  return join(
    filter([purpose, renderDebtNote(debt)], (part) => {
      return part !== undefined;
    }),
    "  ",
  ).replaceAll("|", () => {
    return raw`\|`;
  });
}
