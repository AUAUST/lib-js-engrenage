import type { GateStep } from "#workflows/gate/apis/GateStep.ts";
import type { GateMode } from "#workflows/gate/types/GateMode.ts";

export interface GateRunOptions {
  readonly mode: GateMode;
  readonly audience?: GateStep["audience"];
  /**
   * Names of the whole-project checks and configured commands `all` leaves out;
   * any other mode refuses them.
   */
  readonly skip?: readonly string[];
}
