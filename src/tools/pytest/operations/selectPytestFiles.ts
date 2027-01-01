import { selectPythonFiles } from "#tools/uv";
import type { LoadedConfig } from "#project/config";
import type { GateSelection } from "#project/gate";
import type { Files } from "#types";

/**
 * Those of `files` whose change runs pytest in their Python directory.
 */
export function selectPytestFiles(
  config: LoadedConfig,
  files: Files,
): Promise<readonly GateSelection[]> {
  return selectPythonFiles(config, files);
}
