import type { GateResult, GateStepEntry } from "#project/gate/index";
import type { Files } from "#types/Files";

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
   * Checks or fixes the changed `files`, given the `removed` ones, as `GateRun`
   * states. A result with `ok` false fails the step with its `output`, an
   * exception with its message.
   */
  run(files: Files, removed: Files): Promise<GateResult>;
}
