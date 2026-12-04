import { resolveEslintArguments } from "#tools/eslint/index.ts";

export default function (args: string[]): readonly string[] {
  return resolveEslintArguments(args);
}
