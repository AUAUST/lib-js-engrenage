import { some } from "@auaust/toolkit/array";

import { loadHostedProject } from "#tools/metalbrain/adapters/loadHostedProject.ts";
import { settingsPart } from "#tools/metalbrain/claude/constants";
import { writeSyncedFiles } from "#tools/metalbrain/operations/writeSyncedFiles.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";

async function installSettings(config: LoadedConfig): Promise<void> {
  const { installSetup, listMissingSetup } = await loadMetalbrain(
    config.context.root,
    ["installSetup", "listMissingSetup"],
  );

  const project = await loadHostedProject(config);

  const missing = await listMissingSetup(project);

  if (some(missing, ({ part }) => part === settingsPart)) {
    await installSetup(project, { part: settingsPart });
  }
}

/**
 * Writes metalbrain's hooks, permissions, subagent cache TTL and attribution into
 * `.claude/settings.json`, keeping the entries it does not own. Does nothing
 * unless `claude` is a preferred agent and metalbrain's `claudeSettings` is not
 * `false`; with the option unset, it writes only when the file exists, `settings`
 * is set or attribution is disabled.
 */
export async function syncClaudeSettings(
  loaded: LoadedConfig,
  {
    settings = false,
  }: {
    /**
     * Creates `.claude/settings.json` when it is missing beside `AGENTS.md`.
     */
    settings?: boolean;
  } = {},
) {
  if (settings) {
    await installSettings(loaded);
  }

  await writeSyncedFiles(loaded, { parts: ["settings"] });
}
