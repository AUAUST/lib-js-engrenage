import { resolveVitestCoverageArguments } from "#tools/vitest";

export default function (args: string[]): readonly string[] {
  return resolveVitestCoverageArguments(args);
}
