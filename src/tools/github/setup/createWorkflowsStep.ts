import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { workflowsDirectory } from "#tools/github/constants";
import { renderWorkflowSet } from "#tools/github/operations/renderWorkflowSet.ts";
import { resolveWorkflowSet } from "#tools/github/utils/resolveWorkflowSet.ts";
import type { Step, StepContext } from "#project/steps";
import type { File } from "#types";

interface MissingWorkflow {
  file: File;
  content: string;
}

async function findMissingWorkflows(
  context: StepContext,
): Promise<readonly MissingWorkflow[]> {
  const github = await context.resolve("github");

  const { hasDependency } = await context.resolve("dependencies");

  const name = github.workflowsConfigured
    ? github.workflows
    : resolveWorkflowSet({
        traits: await context.getTraits(),
        hasDependency,
      });

  if (name === false) {
    return [];
  }

  const { filesystem } = await context.resolve("git");

  const workflows = await renderWorkflowSet(context, name);

  const exist = await awaitAll(
    map(workflows, ({ file }) => filesystem.exists(file)),
  );

  return filter(workflows, (_, index) => !exist[index]);
}

export function createWorkflowsStep(): Step {
  return {
    name: workflowsDirectory,
    message: "Add the GitHub workflows?",
    async isMissing(context) {
      const missing = await findMissingWorkflows(context);

      return missing.length > 0;
    },
    async plan(context) {
      for (const { file, content } of await findMissingWorkflows(context)) {
        const git = await context.resolve("git");

        await git.filesystem.write(file, content);
      }
    },
  };
}
