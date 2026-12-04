import type { ProgramDeclaration } from "#nexus/cli/types/ProgramDeclaration.ts";
import type { RunSettings } from "#nexus/cli/types/RunSettings.ts";

/**
 * A program a launch runs, with the settings it runs with.
 */
export interface ProgramLaunch extends RunSettings {
  readonly program: ProgramDeclaration;
}
