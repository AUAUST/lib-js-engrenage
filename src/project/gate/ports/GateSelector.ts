import type { LoadedConfig } from "#project/config";
import type { GateSelection } from "#project/gate/ports/GateSelection.ts";
import type { Files } from "#types";

/**
 * Gives those of `files`, existing or not, that a step takes, once per reader,
 * from the project's configuration alone, without loading the step's tool.
 *
 * @experimental
 */
export type GateSelector = (
  config: LoadedConfig,
  files: Files,
) => Promise<readonly GateSelection[]>;
