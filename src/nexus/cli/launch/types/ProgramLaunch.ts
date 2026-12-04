import type { ProgramDeclaration, RunSettings } from "#nexus/cli/types";

/**
 * A program a launch runs, with the settings it runs with.
 */
export interface ProgramLaunch extends RunSettings {
  readonly program: ProgramDeclaration;
}
