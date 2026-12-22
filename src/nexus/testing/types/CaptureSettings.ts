import type { RunSettings } from "#nexus/cli";
import type { Verbosity } from "#nexus/reports";

/**
 * How a captured run runs, with the default extensions unless it names its own.
 */
export interface CaptureSettings extends Omit<RunSettings, "argv"> {
  /**
   * The verbosity whose reports the run captures while neither its options nor
   * its debug variable set one.
   */
  readonly verbosity?: Verbosity;
}
