import { filter, flatMap } from "@auaust/toolkit/array";

import { listLocalFiles } from "#tools/git";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain";
import type { LoadedConfig } from "#project/config";
import type { Files } from "#types";

/**
 * Those of `files`, present or tracked, that are metalbrain's records or its
 * files local to a checkout, which agents write at any time and no code reads:
 * the gate's only source on which files spare the steps `codeSteps` names.
 *
 * @throws {Error} When git fails.
 */
export async function listAgentFiles(
  config: LoadedConfig,
  files: Files,
): Promise<Files> {
  const { root } = config.context;

  if (files.length === 0 || !(await declaresMetalbrain(root))) {
    return [];
  }

  const { listFiles } = await loadMetalbrain(root, ["listFiles"]);

  const globs = flatMap(
    filter(await listFiles(), ({ name, local }) => {
      return local || name === "records";
    }),
    ({ globs }) => globs,
  );

  return listLocalFiles(await config.resolve("git"), root, globs, files);
}
