import { resolvePrettierCheckArguments } from "#tools/prettier";

export default function (args: string[]): readonly string[] {
  return resolvePrettierCheckArguments(args);
}
