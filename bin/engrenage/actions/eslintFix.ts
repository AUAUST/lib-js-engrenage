import { resolveEslintFixArguments } from "#tools/eslint/index.ts";
import type { LoadedConfig } from "#workflows/config/index.ts";

export default function (
  args: string[],
  config: LoadedConfig,
): Promise<readonly string[]> {
  return resolveEslintFixArguments(args, config);
}
