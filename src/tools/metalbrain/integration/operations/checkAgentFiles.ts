import { join, map } from "@auaust/toolkit/array";

import { describeThrown } from "#foundation/thrown";
import { loadHostedProject } from "#tools/metalbrain/adapters/loadHostedProject.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";

/**
 * Runs every check metalbrain has on the staged agent files.
 *
 * @throws {Error} One fails, the message holding what each found.
 */
export async function checkAgentFiles(config: LoadedConfig): Promise<void> {
  const {
    checkProject,
  } = await loadMetalbrain(config.context.root, ["checkProject"]);

  const failures = await checkProject(await loadHostedProject(config));

  if (failures.length > 0) {
    throw new Error(
      join(
        map(failures, ({ check, error }) => {
          return `${check}: ${describeThrown(error)}`;
        }),
        "\n",
      ),
      { cause: failures.length === 1 ? failures[0]?.error : undefined },
    );
  }
}
