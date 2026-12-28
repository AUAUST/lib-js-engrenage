import { relative } from "node:path";

import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { toPosixPath } from "#foundation/filesystem";
import { workflowsDirectory, workflowSets } from "#tools/github/constants";
import { renderWorkflow } from "#tools/github/operations/renderWorkflow.ts";
import { resolveEntriesCheck } from "#tools/github/operations/resolveEntriesCheck.ts";
import type { LoadedConfig } from "#project/config";
import type { WorkflowSetName } from "#tools/github/types";
import type { File } from "#types";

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
    { testShards, lintJob },
  ] = await awaitAll([config.resolve("git"), config.resolve("github")]);

  const entriesCheck = await resolveEntriesCheck(config);

  const directory = toPosixPath(relative(root, config.context.root)) || ".";

  return awaitAll(
    map(workflowSets[name].files, async (file) => {
      return {
        file: `${workflowsDirectory}/${file}`,
        content: await renderWorkflow(name, file, {
          directory,
          testShards,
          lintJob,
          entriesCheck,
        }),
      };
    }),
  );
}
