import { resolveVitestWatchArguments } from "#tools/vitest";

export default function (args: string[]): readonly string[] {
  return resolveVitestWatchArguments(args);
}
