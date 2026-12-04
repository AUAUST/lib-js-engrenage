import { eslintFlagArguments } from "#tools/eslint/constants.ts";

export function resolveEslintArguments(args: readonly string[]): string[] {
  return [...eslintFlagArguments, ...args];
}
