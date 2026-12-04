import { resolveTsdownArguments } from "#tools/tsdown/index.ts";

export default function (args: string[]): readonly string[] {
  return resolveTsdownArguments(args);
}
