import { resolveEslintSuppressArguments } from "#tools/eslint/index.ts";

export default function (args: string[]): readonly string[] {
  return resolveEslintSuppressArguments(args);
}
