import type { Reporter } from "@auaust/extendo/reports";

import { createCheckedSource } from "#metalbrain/commands/adapters/createCheckedSource.ts";
import { loadConfig } from "#metalbrain/config";
import type { Filesystem } from "#foundation/filesystem";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { Directory } from "#types";

/**
 * The project metalbrain's own config at `root` states, over the files a host
 * has staged there, or `undefined` when `root` itself holds none.
 *
 * @throws {Error} The config is invalid.
 */
export async function loadHostedSource(
  root: Directory,
  options: {
    /**
     * Where the project reports.
     */
    readonly reporter: Reporter;
    /**
     * Holds the files the host has staged, and the writes of the sync.
     */
    readonly filesystem: Filesystem;
  },
): Promise<ProjectSource | undefined> {
  const config = await loadConfig(root, options);

  return config?.root === root
    ? createCheckedSource(config, options)
    : undefined;
}
