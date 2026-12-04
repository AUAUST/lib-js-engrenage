import { resolveEslintFixArguments } from "#tools/eslint";
import type { LoadedConfig } from "#workflows/config";

export default function (
  args: string[],
  config: LoadedConfig,
): Promise<readonly string[]> {
  return resolveEslintFixArguments(args, config);
}
