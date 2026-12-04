import { resolvePrettierCheckArguments } from "#tools/prettier/index.ts";

export default function (args: string[]): readonly string[] {
  return resolvePrettierCheckArguments(args);
}
