import { resolveVitestDistArguments } from "#tools/vitest/index.ts";

export default function (args: string[]): readonly string[] {
  return resolveVitestDistArguments(args);
}
