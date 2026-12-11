import type { GateStep } from "#workflows/gate/apis";

/**
 * A group of gate steps a phase runs, timed under its name.
 */
export interface PhaseGroup {
  readonly group: string;
  readonly steps: readonly GateStep[];
  /**
   * Whether the group's shared steps run at once rather than one after another.
   */
  readonly concurrent: boolean;
}
