import type { Reporter } from "@auaust/extendo/reports";

import type { HostFunctions } from "#metalbrain/config";
import type { Filesystem } from "#metalbrain/files";
import type { PlanningOptions } from "#metalbrain/planning";
import type { ResolvedAgents } from "#metalbrain/runtimes";
import type { Directory } from "#types";

/**
 * A project as its config states it, whichever config that is: all metalbrain
 * needs to answer its own commands and hooks there.
 */
export interface ProjectSource {
  /**
   * Absolute path the project's relative paths resolve against.
   */
  readonly root: Directory;
  /**
   * Reads the project's files, and holds the writes `flushWrites` applies.
   */
  readonly filesystem: Filesystem;
  /**
   * Formats the pending writes.
   */
  formatWrites(): Promise<void>;
  /**
   * Applies the pending writes without reporting them.
   */
  flushWrites(): Promise<void>;
  /**
   * Where answers report what they skip or warn of.
   */
  readonly reporter: Reporter;
  /**
   * The command applying a changed option to the files generated from it.
   */
  readonly syncCommand: string;
  /**
   * The answers only the program hosting metalbrain can give.
   */
  readonly host: HostFunctions;
  /**
   * The options on agents, their defaults applied.
   */
  loadAgents(): Promise<ResolvedAgents>;
  /**
   * The options on GitHub, their defaults applied; `repository`, as `owner/repo`,
   * is the one at `root`, `undefined` when nothing states it.
   */
  loadGithub(): Promise<
    PlanningOptions & { readonly repository: string | undefined }
  >;
}
