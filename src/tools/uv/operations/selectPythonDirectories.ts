import { filterMap } from "@auaust/toolkit/array";

import { findFileExtension } from "#batiment/languages";
import { isWithin, relativeWithin, resolve } from "#foundation/filesystem";
import { listPythonDirectories } from "#tools/uv/operations/listPythonDirectories.ts";
import type { LoadedConfig } from "#project/config";
import type { SelectedPythonDirectory } from "#tools/uv/types";
import type { Files } from "#types";

/**
 * The Python directories holding one of the Python files among `files`, paths
 * from the project root; every Python directory without `files`.
 */
export async function selectPythonDirectories(
  config: LoadedConfig,
  files: Files | undefined,
): Promise<readonly SelectedPythonDirectory[]> {
  const { root } = config.context;

  const directories = await listPythonDirectories(config);

  return filterMap(directories, ({ dir, extensions }) => {
    const cwd = resolve(root, dir);

    const own = files === undefined
      ? undefined
      : filterMap(files, (file) => {
          const path = resolve(root, file);

          return isWithin(cwd, path) &&
            findFileExtension(file, extensions) !== undefined
            ? relativeWithin(cwd, path)
            : undefined;
        });

    return own?.length === 0
      ? undefined
      : {
          dir,
          cwd,
          files: own,
        };
  });
}
