import { compare } from "natural-orderby";

import { toLowerCase } from "@auaust/toolkit/string";

const compareOrdered = compare();

export function compareNaturally(left: string, right: string): number {
  return compareOrdered(toLowerCase(left), toLowerCase(right));
}
