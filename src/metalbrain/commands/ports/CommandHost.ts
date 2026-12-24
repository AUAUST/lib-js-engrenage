import type { CommandProject } from "#metalbrain/commands/ports/CommandProject.ts";
import type { WordCaps } from "#metalbrain/facts";
import type { Directory } from "#types";

/**
 * What metalbrain's commands ask their host once they run, each answer loading
 * its code only when asked.
 */
export interface CommandHost {
  /**
   * The project the run is in, loaded once per run, or the one holding
   * `directory`.
   *
   * @throws When its options are invalid.
   */
  loadProject(directory?: Directory): Promise<CommandProject>;
  /**
   * The word caps of the project the run is in, read without validating its other
   * options, for a command's help.
   */
  loadWordCaps(): Promise<WordCaps>;
}
