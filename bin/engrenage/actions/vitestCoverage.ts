import { resolveVitestCoverageArguments } from "#tools/vitest/index.ts";

export default function (args: string[]): readonly string[] {
  return resolveVitestCoverageArguments(args);
}
