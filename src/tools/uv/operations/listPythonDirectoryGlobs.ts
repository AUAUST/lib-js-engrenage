import { flatMap, map } from "@auaust/toolkit/array";

import { listForeignNamespaces } from "#project/environments";
import { pythonLanguage } from "#project/languages/constants";
import type { ConfigResolver } from "#project/config";
import type { Globs } from "#types";

/**
 * Globs, from the project root, of the files of every directory named `name`
 * within the active foreign namespaces selecting Python.
 */
export async function listPythonDirectoryGlobs(
  config: ConfigResolver,
  name: string,
): Promise<Globs> {
  const namespaces = await listForeignNamespaces(config);

  return flatMap(namespaces, ({ dirs, languages }) => {
    return languages.includes(pythonLanguage)
      ? map(dirs, (dir) => `${dir}/**/${name}/**`)
      : [];
  });
}
