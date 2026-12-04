import { relative } from "node:path";

import { toPosixPath } from "#foundation/filesystem/index.ts";
import { workflowsDirectory, workflowSets } from "#tools/github/constants.ts";
import { renderWorkflow } from "#tools/github/operations/renderWorkflow.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { WorkflowSetName } from "#tools/github/types/WorkflowSetName.ts";
import type { File } from "#types/File.ts";

interface RenderedWorkflow {
  file: File;
  content: string;
}

export async function renderWorkflowSet(
  config: LoadedConfig,
  name: WorkflowSetName,
): Promise<readonly RenderedWorkflow[]> {
  const [
    { root },
    { testShards },
  ] = await Promise.all([config.resolve("git"), config.resolve("github")]);

  const directory = toPosixPath(relative(root, config.context.root)) || ".";

  return Promise.all(
    workflowSets[name].files.map(async (file) => {
      return {
        file: `${workflowsDirectory}/${file}`,
        content: await renderWorkflow(name, file, {
          directory,
          testShards,
        }),
      };
    }),
  );
}
