import type { Lazy } from "#nexus/cli/types/Lazy.ts";
import type { SplitEngine } from "#nexus/cli/types/SplitEngine.ts";

/**
 * How an extension splits a run's arguments into several invocations.
 */
export interface ExtensionSplit {
  /**
   * The name of the extension's option whose bare flag separates invocations,
   * wherever it stands: no command parses it.
   */
  readonly option: string;
  /**
   * What splits the arguments, loaded once they hold the separator.
   */
  readonly engine: Lazy<SplitEngine>;
}
