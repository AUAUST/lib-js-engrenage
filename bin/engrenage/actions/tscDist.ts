import { loadRunConfig } from "#tools/nexus/index.ts";
import { resolveTscDistArguments } from "#tools/typescript/index.ts";
import type { ToolRuns } from "#workflows/cli/index.ts";

export default async function (args: string[]): Promise<ToolRuns> {
  return {
    runs: await resolveTscDistArguments(await loadRunConfig(), args),
  };
}
