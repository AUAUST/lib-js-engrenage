import { resolveEslintSuppressArguments } from "#tools/eslint";

export default function (args: string[]): readonly string[] {
  return resolveEslintSuppressArguments(args);
}
