import { filter, some } from "@auaust/toolkit/array";
import { endsWith } from "@auaust/toolkit/string";

import { everyTypescriptExtension } from "#batiment/typescript/constants";
import { selectEnvironmentFiles } from "#project/structure";
import type { LoadedConfig } from "#project/config";
import type { GateSelection } from "#project/gate";
import type { Files } from "#types";

/**
 * Those of `files` that are an environment's TypeScript files.
 */
export async function selectTypedFiles(
  config: LoadedConfig,
  files: Files,
): Promise<readonly GateSelection[]> {
  return selectEnvironmentFiles(
    config,
    filter(files, (file) => {
      return some(everyTypescriptExtension, (extension) => {
        return endsWith(file, extension);
      });
    }),
  );
}
