import type { LoadedConfig } from "#project/config";
import type { GateChanges } from "#project/gate/ports/GateChanges.ts";
import type { GateResult } from "#project/gate/ports/GateResult.ts";

/**
 * Runs a step on the `changes` the gate verifies to the files it reads; a step
 * handing `files` to a tool passes without running it when they are empty.
 *
 * @experimental
 */
export type GateRun = (
  config: LoadedConfig,
  changes: GateChanges,
) => Promise<GateResult>;
