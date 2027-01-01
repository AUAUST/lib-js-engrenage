import type { EntryShape } from "@auaust/nexus/extensions";

import type { Lazy } from "#foundation/modules";
import type { GateCheck } from "#project/gate/ports/GateCheck.ts";
import type { GateRun } from "#project/gate/ports/GateRun.ts";
import type { GateSelector } from "#project/gate/ports/GateSelector.ts";
import type { GateStage } from "#project/gate/ports/GateStage.ts";

/**
 * A gate step, whose run is loaded only when the gate runs it; a rejection fails
 * the step with its message.
 *
 * @experimental
 */
export interface GateStepEntry extends EntryShape, Lazy<GateRun> {
  /**
   * Labels the step's failures and warnings in the gate's report.
   */
  readonly name: string;
  /**
   * When the step runs. A `warnings` step only warns; any other step that does
   * not pass fails the gate.
   */
  readonly stage: GateStage;
  /**
   * `everyone` runs the step in every gate run, the Git hook's `--everyone` run
   * included; `agents` only in the agents' default run.
   */
  readonly audience: "everyone" | "agents";
  /**
   * The step runs with no other gate step beside it, for a step whose outcome
   * depends on the load around it, such as tests with timeouts: after the steps
   * sharing its stage's phase have settled, one exclusive step at a time.
   */
  readonly exclusive?: true | undefined;
  /**
   * The step's whole-project check, run by `gate --all` after the checks of the
   * stages before its own; a step without one is left out of that run.
   */
  readonly check?: Lazy<GateCheck> | undefined;
  /**
   * The worktree gate, which agents run once before delivery, also runs
   * `check`, beside the `checks` stage: for a step whose faults a change may
   * cause in files it leaves alone. A failure of `check` there replaces the
   * one of the step's run.
   */
  readonly checkedAtDelivery?: true | undefined;
  /**
   * The step's check when an agent stops, run on the files that agent changed:
   * it writes no project file and fails only over faults in those files. A
   * rejection never refuses the stop, since nothing ties it to them. A step
   * without one does not run there.
   */
  readonly stop?: Lazy<GateRun> | undefined;
  /**
   * Tells which files the step takes, so that the gate reports one whose `readBy`
   * leaves the step out; a step without one is never reported.
   */
  readonly selects?: Lazy<GateSelector> | undefined;
}

declare global {
  namespace Engrenage {
    interface Slots {
      "gate.steps": GateStepEntry;
    }
  }
}
