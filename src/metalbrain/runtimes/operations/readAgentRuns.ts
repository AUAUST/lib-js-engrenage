import { readdir } from "node:fs/promises";
import { join } from "node:path";

import { isMissingError, readTextFile } from "#foundation/filesystem";
import { formatSkippedFiles } from "#metalbrain/runtimes/utils/formatSkippedFiles.ts";
import { parseAgentRun } from "#metalbrain/runtimes/utils/parseAgentRun.ts";
import { parseAgentRunFile } from "#metalbrain/runtimes/utils/parseAgentRunFile.ts";
import type { AgentRun } from "#metalbrain/runtimes/types";
import type { Directory, File } from "#types";

// @debt lists recursively to serve both the stats root and one session directory, so a run file anywhere below, such as under `starts/`, would count as a run; callers should name the level they read
async function listRecords(directory: Directory): Promise<readonly string[]> {
  try {
    return await readdir(directory, { recursive: true });
  } catch (error) {
    if (isMissingError(error)) {
      return [];
    }

    throw error;
  }
}

/**
 * The runs recorded under `directory`, skipping each file that is no run file;
 * `warn` receives one warning for all those skipped.
 */
export async function readAgentRuns(
  directory: Directory,
  { warn }: { warn?: ((message: string) => void) | undefined } = {},
): Promise<readonly AgentRun[]> {
  const records = await listRecords(directory);

  const skipped: { path: File; error: unknown }[] = [];

  const runs = await Promise.all(
    records
      .filter((record) => parseAgentRunFile(record, "recorded") !== undefined)
      .map(async (record) => {
        const path = join(directory, record);

        const content = await readTextFile(path);

        try {
          return content === undefined
            ? undefined
            : parseAgentRun(content, path);
        } catch (error) {
          skipped.push({ path, error });
        }
      }),
  );

  const warning = formatSkippedFiles("agent run", skipped);

  if (warning !== undefined) {
    warn?.(warning);
  }

  return runs.filter((run) => run !== undefined);
}
