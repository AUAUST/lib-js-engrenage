import type { WordCaps } from "#metalbrain/facts";
import type { Agent } from "#metalbrain/runtimes/types/Agent.ts";
import type { Gate } from "#metalbrain/runtimes/types/Gate.ts";
import type { SubagentCacheTtl } from "#metalbrain/runtimes/types/SubagentCacheTtl.ts";
import type { Directory, Globs } from "#types";

/**
 * The resolved `agents` config section. `preferred` is `undefined` when unset,
 * and resolution fails when it names a runtime no active extension registers.
 */
export interface ResolvedAgents {
  readonly compass: string | undefined;
  readonly preferred: readonly Agent[] | undefined;
  readonly instructionFiles: Globs;
  readonly snippetsDir: Directory | undefined;
  readonly claudeSettings: boolean | undefined;
  readonly attribution: boolean | undefined;
  readonly subagentCacheTtl: SubagentCacheTtl;
  readonly outputLimit: number;
  /**
   * The paths agents may cite in lasting texts, beside those git holds for every
   * checkout, each list in .gitignore syntax from the project root.
   */
  readonly citations: {
    readonly transient: Globs;
    readonly lasting: Globs;
  };
  readonly wordCaps: WordCaps;
  readonly gate: Gate;
}
