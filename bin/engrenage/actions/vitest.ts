import { resolveVitestArguments } from "#tools/vitest/index.ts";

export default function (args: string[]): readonly string[] {
  return resolveVitestArguments(args);
}
