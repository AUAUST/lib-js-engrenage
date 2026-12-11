import type { GateChanges, GateResult, GateStepEntry } from "#project/gate";

/**
 * A step as one gate stage runs it, its config already bound: a contributed step,
 * a configured command or the local files check.
 */
export interface GateStep {
  /**
   * The audience of the step's entry, as `GateStepEntry.audience` states.
   */
  readonly audience: GateStepEntry["audience"];
  /**
   * Names the step in the failures the gate reports.
   */
  readonly name: string;
  /**
   * Whether the step runs alone, as `GateStepEntry.exclusive` states.
   */
  readonly exclusive?: boolean;
  /**
   * Checks or fixes the `changes`, as `GateRun` states. A result with `ok` false
   * fails the step with its `output`, an exception with its message.
   */
  run(changes: GateChanges): Promise<GateResult>;
}
