import { resolveEslintArguments } from "#tools/eslint";

export default function (args: string[]): readonly string[] {
  return resolveEslintArguments(args);
}
