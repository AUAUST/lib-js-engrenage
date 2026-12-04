import { resolveVitestDistArguments } from "#tools/vitest";

export default function (args: string[]): readonly string[] {
  return resolveVitestDistArguments(args);
}
