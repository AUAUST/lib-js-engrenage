import type { CommandPath } from "#nexus/cli/types/CommandPath.ts";
import type { Resolution } from "#nexus/cli/types/Resolution.ts";
import type { RunOptionValues } from "#nexus/cli/types/RunOptionValues.ts";

interface ResolvedChain {
  readonly kind: "chain";
  /**
   * The path of the chain's first invocation.
   */
  readonly path: CommandPath;
  /**
   * Each invocation of the chain, in the order it runs.
   */
  readonly invocations: readonly Extract<Resolution, { kind: "invocation" }>[];
  /**
   * The scenario the first invocation's command or a group above it declares.
   */
  readonly scenario?: string;
  /**
   * The run options every invocation sets, applying to the whole run.
   */
  readonly runOptions: RunOptionValues;
}

/**
 * What a run's argv resolves to: a single invocation's resolution, or the chain
 * of several, `--next` separating them.
 */
export type RunResolution = Resolution | ResolvedChain;
