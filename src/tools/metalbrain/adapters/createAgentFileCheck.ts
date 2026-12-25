import { checkAgentFiles, type AgentFileCheck } from "#metalbrain/commands";
import { loadSyncSource } from "#tools/metalbrain/adapters/loadSyncSource.ts";
import type { SyncRun } from "#project/sync";

/**
 * The sync target running metalbrain's check `check` on the staged agent files.
 */
export function createAgentFileCheck(check: AgentFileCheck): SyncRun {
  return async (config) => {
    const [failure] = await checkAgentFiles(await loadSyncSource(config), {
      checks: [check],
      reports: [],
    });

    if (failure !== undefined) {
      throw failure.error;
    }
  };
}
