import { loadHostedSource } from "@auaust/metalbrain/commands";

import { createFilesystem } from "#foundation/filesystem";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import type { Directory } from "#types";

/**
 * The project metalbrain's own config at `root` states, with the filesystem
 * staging its writes, failing without a config.
 */
export async function loadOwnSource(
  root: Directory,
  reporter = createTestReporter(),
) {
  const filesystem = createFilesystem(root);

  const source = await loadHostedSource(root, { reporter, filesystem });

  if (source === undefined) {
    throw new Error("The project holds no config of metalbrain's own");
  }

  return { ...source, filesystem };
}
