import { loadLazy } from "#foundation/modules";
import { createLoadPlan, type LoadPlan } from "#metalbrain/instructions";
import type { AgentRuntime } from "#metalbrain/runtimes/ports";
import type { Workspace } from "#metalbrain/workspace";
import type { Globs } from "#types";

/**
 * The load plan of each runtime of the workspace's agents stating the files it
 * loads, by the runtime's name, read from the instruction files as installed.
 */
export async function createLoadPlans({
  workspace: { filesystem, agents },
  runtimes,
  instructionFiles,
  ...sources
}: {
  workspace: Workspace;
  runtimes: readonly AgentRuntime[];
  instructionFiles: Globs;
} & Pick<
  Parameters<typeof createLoadPlan>[0],
  "instructions" | "generated" | "locate"
>): Promise<ReadonlyMap<string, LoadPlan>> {
  const plans = new Map<string, LoadPlan>();

  for (const { name, files } of runtimes) {
    if (files === undefined || !agents.some((agent) => agent === name)) {
      continue;
    }

    const listFiles = await loadLazy(files);

    plans.set(
      name,
      await createLoadPlan({
        ...sources,
        filesystem,
        instructionFiles: await filesystem.glob(instructionFiles),
        harness: await listFiles(filesystem),
      }),
    );
  }

  return plans;
}
