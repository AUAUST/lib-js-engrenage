import { every, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import {
  isWithin,
  relativeWithin,
  resolveWithin,
} from "#foundation/filesystem";
import { workflowsDirectory, workflowSets } from "#tools/github/constants";
import type { ConfigResolver, FileLocation } from "#project/config";

export async function locateWorkflowFiles(
  config: ConfigResolver,
): Promise<FileLocation | undefined> {
  const [
    { workflows },
    git,
  ] = await awaitAll([config.resolve("github"), config.resolve("git")]);

  if (workflows === false) {
    return;
  }

  const { root } = config.context;

  const files = map(workflowSets[workflows].files, (file) => {
    return resolveWithin(git.root, `${workflowsDirectory}/${file}`);
  });

  if (!every(files, (file) => isWithin(root, file))) {
    return;
  }

  return {
    globs: map(files, (file) => relativeWithin(root, file)),
  };
}
