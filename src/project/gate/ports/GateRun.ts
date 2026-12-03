import type { LoadedConfig } from "#project/config/index";
import type { GateChanges } from "#project/gate/ports/GateChanges";
import type { GateResult } from "#project/gate/ports/GateResult";

/**
 * Runs a step on the `changes` the gate verifies.
 *
 * @experimental
 */
export type GateRun = (
  config: LoadedConfig,
  changes: GateChanges,
) => Promise<GateResult>;
