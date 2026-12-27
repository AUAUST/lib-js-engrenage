import { filter, includes, map } from "@auaust/toolkit/array";
import type { ProjectSource } from "@auaust/metalbrain/commands";

import { engrenage } from "#constants";
import { loadProjectSource } from "#tools/metalbrain/adapters/loadProjectSource.ts";
import { claudeTarget } from "#tools/metalbrain/claude/constants";
import { agentsTarget } from "#tools/metalbrain/integration/constants";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";
import type { SyncDone } from "#project/sync";

/**
 * The source of `config`'s project, its findings without those engrenage
 * reports itself.
 */
async function loadReportedSource(
  config: LoadedConfig,
): Promise<ProjectSource> {
  const source = await loadProjectSource(config);

  return {
    ...source,
    async loadFindings() {
      const own = new Set(map(config.context.findings(), ({ key }) => key));

      return filter(
        await source.loadFindings(),
        // @debt engrenage's own instructions, stated in the slot's former form, are read through upgrades, and only engrenage's authors can act on that notice; stating them as definitions removes the need to hide it
        (finding) => {
          return (
            !own.has(finding.key) &&
            !(
              finding.severity === "notice" &&
              "source" in finding &&
              finding.source === engrenage
            )
          );
        },
      );
    },
  };
}

/**
 * Has metalbrain report on the agent files a sync wrote: after the `agents`
 * target, all engrenage does not report itself; the agents' integration alone
 * after the `claude` one.
 */
export async function reportSyncedAgentFiles({
  config,
  targets,
}: SyncDone): Promise<void> {
  const {
    checkAgentFiles,
  } = await loadMetalbrain(config.context.root, "commands");

  if (includes(targets, agentsTarget)) {
    await checkAgentFiles(await loadReportedSource(config), { checks: [] });
  } else if (includes(targets, claudeTarget)) {
    await checkAgentFiles(await loadProjectSource(config), {
      checks: [],
      reports: ["integration"],
    });
  }
}
