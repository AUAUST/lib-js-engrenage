import { flatMap, map } from "@auaust/toolkit/array";

import { relativeWithin, resolve } from "#foundation/filesystem";
import { selectPythonDirectories } from "#tools/uv/operations/selectPythonDirectories.ts";
import type { LoadedConfig } from "#project/config";
import type { GateSelection } from "#project/gate";
import type { Files } from "#types";

/**
 * Those of `files` that are a Python directory's Python files, which every
 * Python tool's step runs on.
 */
export async function selectPythonFiles(
  config: LoadedConfig,
  files: Files,
): Promise<readonly GateSelection[]> {
  const { root } = config.context;

  const directories = await selectPythonDirectories(config, files);

  return flatMap(directories, ({ dir, cwd, files: own = [] }) => {
    return map(own, (file) => {
      return {
        file: relativeWithin(root, resolve(cwd, file)),
        reader: `Python directory "${dir}"`,
      };
    });
  });
}
