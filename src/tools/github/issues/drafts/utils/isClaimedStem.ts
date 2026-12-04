import { parseStem } from "#tools/github/issues/reads";

export function isClaimedStem(stem: string): boolean {
  return parseStem(stem)?.kind === "issue";
}
