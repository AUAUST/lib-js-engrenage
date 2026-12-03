import { loadRunConfig } from "#tools/nexus/index";
import { resolveTscDistArguments } from "#tools/typescript/index";
import type { ToolRuns } from "#workflows/cli/index";

export default async function (args: string[]): Promise<ToolRuns> {
  return {
    runs: await resolveTscDistArguments(await loadRunConfig(), args),
  };
}
