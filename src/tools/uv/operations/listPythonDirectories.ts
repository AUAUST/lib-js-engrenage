import { flatMap, map } from "@auaust/toolkit/array";

import { listForeignNamespaces } from "#project/environments";
import { pythonLanguage } from "#project/languages/constants";
import type { ConfigResolver } from "#project/config";
import type { PythonDirectory } from "#tools/uv/types";

/**
 * The directories of every active foreign namespace selecting Python.
 */
export async function listPythonDirectories(
  config: ConfigResolver,
): Promise<readonly PythonDirectory[]> {
  const namespaces = await listForeignNamespaces(config);

  return flatMap(namespaces, ({ dirs, extensions }) => {
    const python = extensions[pythonLanguage];

    return python === undefined
      ? []
      : map(dirs, (dir) => {
          return { dir, extensions: python };
        });
  });
}
