import { parseStem } from "#tools/github/issues/reads/index.ts";

export function isClaimedStem(stem: string): boolean {
  return parseStem(stem)?.kind === "issue";
}
