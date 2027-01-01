import { filterMap } from "@auaust/toolkit/array";

import { getFileEnvironment } from "#batiment/environments";
import type { LoadedConfig } from "#project/config";
import type { GateSelection } from "#project/gate";
import type { Files } from "#types";

/**
 * Those of `files` an environment covers.
 */
export async function selectEnvironmentFiles(
  config: LoadedConfig,
  files: Files,
): Promise<readonly GateSelection[]> {
  const context = await config.resolve("structure.context");

  const { environments } = await context.discover();

  return filterMap(files, (file) => {
    const environment = getFileEnvironment(environments.placements, file);

    return environment === undefined
      ? undefined
      : { file, reader: `environment "${environment}"` };
  });
}
