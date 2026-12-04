import type { LoadedConfig } from "#project/config/index.ts";
import type { GateResult } from "#project/gate/ports/GateResult.ts";

/**
 * Checks the whole project without writing any file.
 *
 * @experimental
 */
export type GateCheck = (config: LoadedConfig) => Promise<GateResult>;
