import type { Reporter } from "@auaust/extendo/reports";

import type { HostFunctions } from "#metalbrain/config";
import type { MetalbrainPackage } from "#metalbrain/facts";
import type { Filesystem } from "#metalbrain/files";
import type { ContributedInstruction } from "#metalbrain/instructions";
import type { DeclaredLabel, PlanningOptions } from "#metalbrain/planning";
import type { AgentRuntime, ResolvedAgents } from "#metalbrain/runtimes";
import type { Directory, Globs } from "#types";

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
   * The package shipping metalbrain's own texts.
   */
  readonly textPackage: MetalbrainPackage;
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
   * is the one at `root`, `undefined` when nothing states it, and `owners` are
   * as configured, `undefined` when they are not.
   */
  loadGithub(): Promise<
    PlanningOptions & {
      readonly repository: string | undefined;
      readonly owners: readonly string[] | undefined;
      readonly labels: Readonly<Record<string, DeclaredLabel>>;
      readonly planning: boolean;
    }
  >;
  /**
   * Globs of the project's code, on whose files the rules on code load.
   */
  loadCodeFiles(): Promise<Globs>;
  /**
   * What packages contribute: the roots of those active, and every instruction
   * contributed, inactive and left out ones included.
   */
  loadContributions(): Promise<{
    readonly packages: readonly URL[];
    readonly instructions: readonly ContributedInstruction[];
  }>;
  /**
   * Every runtime the project's agents may run in, metalbrain's own included.
   */
  loadRuntimes(): Promise<readonly AgentRuntime[]>;
}
