import { filterMap } from "@auaust/toolkit/array";

import { listLanguageFiles } from "#project/environments";
import type { LoadedConfig } from "#project/config";
import type { Globs } from "#types";

/**
 * The globs `agents.codeFiles` states, or the files of the project's languages.
 */
export async function loadCodeFiles(config: LoadedConfig): Promise<Globs> {
  const { codeFiles } = await config.resolve("agents");

  if (codeFiles !== undefined) {
    return codeFiles;
  }

  const languages = await config.resolve("environments.languages");

  return listLanguageFiles(
    filterMap(languages, (name) => config.context.languages.get(name)),
  );
}
