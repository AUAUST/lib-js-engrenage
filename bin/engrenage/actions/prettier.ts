import { resolvePrettierArguments } from "#tools/prettier";

export default function (args: string[]): readonly string[] {
  return resolvePrettierArguments(args);
}
