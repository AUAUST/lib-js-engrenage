import { posix } from "node:path";

import { join } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { formerStateDirectory } from "#project/sync/constants";
import type { LoadedConfig } from "#project/config";

/**
 * Asserts no active `state.<artefact>` resource still has its file in the
 * directory state files left, which syncing would silently start afresh from.
 *
 * @throws {Error} One has, naming where each file moves.
 */
export async function assertStateMoved(config: LoadedConfig): Promise<void> {
  const { filesystem, registry } = config.context;

  if (!(await filesystem.isDirectory(formerStateDirectory))) {
    return;
  }

  const resources = await config.resolve("resources");

  const moves: string[] = [];

  for (const { key } of registry.list("files")) {
    const location = startsWith(key, "state.")
      ? resources.get(key)?.location
      : undefined;

    if (location === undefined || !("file" in location)) {
      continue;
    }

    const former = posix.join(
      formerStateDirectory,
      posix.basename(location.file),
    );

    if (await filesystem.exists(former)) {
      moves.push(`- ${former} to ${location.file}`);
    }
  }

  if (moves.length > 0) {
    throw new Error(
      join(
        [
          `State files left ${formerStateDirectory}/. Move each, then sync again:`,
          ...moves,
        ],
        "\n",
      ),
    );
  }
}
