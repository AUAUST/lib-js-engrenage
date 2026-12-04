import { loadRunConfig } from "#tools/nexus";
import { resolveTscDistArguments } from "#tools/typescript";
import type { ToolRuns } from "#workflows/cli";

export default async function (args: string[]): Promise<ToolRuns> {
  return {
    runs: await resolveTscDistArguments(await loadRunConfig(), args),
  };
}
