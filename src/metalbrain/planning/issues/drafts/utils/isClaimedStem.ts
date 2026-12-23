import { parseStem } from "#foundation/references";

export function isClaimedStem(stem: string): boolean {
  return parseStem(stem)?.kind === "issue";
}
