import { resolveVitestArguments } from "#tools/vitest";

export default function (args: string[]): readonly string[] {
  return resolveVitestArguments(args);
}
