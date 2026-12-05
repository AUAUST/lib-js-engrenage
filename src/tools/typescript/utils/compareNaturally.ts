import { compare } from "natural-orderby";

const compareOrdered = compare();

export function compareNaturally(left: string, right: string): number {
  return compareOrdered(left.toLowerCase(), right.toLowerCase());
}
