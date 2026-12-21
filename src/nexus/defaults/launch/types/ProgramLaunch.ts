import type { ProgramDeclaration, RunSettings } from "#nexus/cli";
import type { Output } from "#nexus/scenarios";

/**
 * A program a launch runs, with the settings it runs with.
 */
export interface ProgramLaunch extends RunSettings {
  readonly program: ProgramDeclaration;
  /**
   * Where the run prints, nexus's scenarios by default.
   */
  readonly output?: Output;
}
