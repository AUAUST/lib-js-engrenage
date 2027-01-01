import { difference } from "@auaust/toolkit/array";

import { listAgentFiles } from "#workflows/gate/operations/listAgentFiles.ts";
import type { LoadedConfig } from "#project/config";
import type { Files } from "#types";

/**
 * Those of `files` that `listAgentFiles` does not list.
 *
 * @throws {Error} When git fails.
 */
export async function omitAgentFiles(
  config: LoadedConfig,
  files: Files,
): Promise<Files> {
  return difference(files, await listAgentFiles(config, files));
}
