import type { Lazy } from "#nexus/cli/types/Lazy.ts";
import type { WrapRequest } from "#nexus/cli/types/WrapRequest.ts";
import type { Verbosity } from "#nexus/reports";

/**
 * When an extension reports on a run once it ends, unless aborted.
 */
export interface ExtensionWrap {
  /**
   * The names of the extension's options that trigger it.
   */
  readonly options: readonly string[];
  /**
   * The verbosity also triggering it when the run ends at it.
   */
  readonly verbosity?: Verbosity;
  /**
   * The engine or what loads it.
   */
  readonly engine: Lazy<
    (request: WrapRequest) => unknown,
    [request: WrapRequest]
  >;
}
