import { planEslintRuns, resolveEslintSuppressArguments } from "#tools/eslint";
import type { ToolRuns } from "#workflows/cli";
import type { LoadedConfig } from "#workflows/config";

export default async function (
  args: string[],
  config: LoadedConfig,
): Promise<ToolRuns> {
  return {
    runs: await planEslintRuns(config, resolveEslintSuppressArguments(args)),
    sequential: true,
  };
}
