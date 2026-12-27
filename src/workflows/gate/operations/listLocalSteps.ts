import { join } from "@auaust/toolkit/array";

import { listLocalFiles, type ChangeMode } from "#tools/git";
import { listLocalFilePatterns } from "#tools/metalbrain";
import type { LoadedConfig } from "#project/config";
import type { GateStep } from "#workflows/gate/apis";

/**
 * The steps checking the changes before any other in `mode`: in `staged` mode,
 * the check refusing local files.
 */
export async function listLocalSteps(
  config: LoadedConfig,
  mode: ChangeMode,
): Promise<GateStep[]> {
  if (mode !== "staged") {
    return [];
  }

  const { root } = config.context;

  const git = await config.resolve("git");

  const globs = await listLocalFilePatterns(config);

  const local: GateStep = {
    audience: "everyone",
    name: "local files",
    async run({ files: changed }) {
      const protectedFiles = await listLocalFiles(git, root, globs, changed);

      return {
        ok: protectedFiles.length === 0,
        output: `Local files cannot be committed:\n${join(protectedFiles, "\n")}\nUse git restore --staged -- <paths> to unstage them, or git rm --cached -- <paths> to stop tracking them.`,
      };
    },
  };

  return [local];
}
