import type { Verbosity } from "#nexus/reports";
import type { OpenOutput } from "#nexus/scenarios/types/OpenOutput.ts";
import type { ScenarioPrinters } from "#nexus/scenarios/types/ScenarioPrinters.ts";

/**
 * Where a run prints: the scenarios it may name and how one opens.
 */
export interface Output {
  /**
   * The scenarios a run may name, as `--output` does.
   */
  readonly scenarios: readonly string[];
  /**
   * Opens `scenario`, else the detected one.
   *
   * @throws {Error} When it has no printer.
   */
  open(request: {
    scenario?: string | undefined;
    /**
     * The printers the command binds, by scenario.
     */
    printers?: ScenarioPrinters | undefined;
    /**
     * Read at each report.
     */
    verbosity(): Verbosity;
    /**
     * When the work a completion entry times started.
     */
    readStart(): number;
  }): Promise<OpenOutput>;
}
