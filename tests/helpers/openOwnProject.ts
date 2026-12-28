import { openProject } from "@auaust/metalbrain/hosting/v1";

import { createFilesystem } from "#foundation/filesystem";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import type { Directory } from "#types";

/**
 * The project metalbrain's own config at `root` states, for the `preferred`
 * agents, with the filesystem staging its writes, failing without a config.
 */
export async function openOwnProject(
  root: Directory,
  preferred?: readonly string[],
) {
  const filesystem = createFilesystem(root);

  const project = await openProject(root, {
    reporter: createTestReporter(),
    filesystem,
    preferred,
  });

  if (project === undefined) {
    throw new Error("The project holds no config of metalbrain's own");
  }

  return { project, filesystem };
}
