import { flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import type { LoadedConfig } from "#project/config";
import type { TestedWorkspace } from "#tools/vitest/types";

/**
 * Each workspace of the project, whose files the root scope's tests leave out.
 */
export async function listTestedWorkspaces(
  config: LoadedConfig,
): Promise<TestedWorkspace[]> {
  const groups = await config.resolve("workspaces");

  return awaitAll(
    map(
      flatMap(groups, ({ dirs }) => dirs),
      async (dir) => {
        const scoped = await config.context.scope(dir);

        const { active } = await scoped.resolve("tests");

        return {
          dir,
          config: scoped,
          active,
        };
      },
    ),
  );
}
