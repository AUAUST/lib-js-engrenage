import { resolvePrettierArguments } from "#tools/prettier/index.ts";

export default function (args: string[]): readonly string[] {
  return resolvePrettierArguments(args);
}
