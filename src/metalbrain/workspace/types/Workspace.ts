import type { Filesystem } from "#metalbrain/files";
import type { Agent } from "#metalbrain/workspace/types/Agent.ts";
import type { Directory } from "#types";

/**
 * The workspace agents work in, built by metalbrain's host.
 */
export interface Workspace {
  /**
   * Absolute path every relative path of the workspace resolves against.
   */
  readonly root: Directory;
  /**
   * Reads and writes the files under `root`.
   */
  readonly filesystem: Filesystem;
  /**
   * Directory, relative to `root`, of the state files metalbrain keeps.
   */
  readonly stateDirectory: Directory;
  /**
   * The agents working there; empty when none does.
   */
  readonly agents: readonly Agent[];
}
