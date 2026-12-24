import type { AgentRun } from "#metalbrain/runtimes";
import type { Directory } from "#types";

/**
 * What the stop check asks its host, loading its code only when asked.
 */
export interface StopGate {
  /**
   * Why `run`, working in `directory`, may not stop yet, or `undefined`
   * when it may.
   */
  checkStop(
    directory: Directory,
    run: Pick<AgentRun, "runtime" | "session" | "agent">,
  ): Promise<string | undefined>;
}
