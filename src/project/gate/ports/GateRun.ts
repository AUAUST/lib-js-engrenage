import type { LoadedConfig } from "#project/config/index.ts";
import type { GateChanges } from "#project/gate/ports/GateChanges.ts";
import type { GateResult } from "#project/gate/ports/GateResult.ts";

/**
 * Runs a step on the `changes` the gate verifies.
 *
 * @experimental
 */
export type GateRun = (
  config: LoadedConfig,
  changes: GateChanges,
) => Promise<GateResult>;
