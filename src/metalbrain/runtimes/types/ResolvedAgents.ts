import type { WordCaps } from "#metalbrain/facts/index.ts";
import type { Agent } from "#metalbrain/runtimes/types/Agent.ts";
import type { Gate } from "#metalbrain/runtimes/types/Gate.ts";
import type { SubagentCacheTtl } from "#metalbrain/runtimes/types/SubagentCacheTtl.ts";
import type { Directory } from "#types/Directory.ts";
import type { Globs } from "#types/Globs.ts";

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
  readonly wordCaps: WordCaps;
  readonly gate: Gate;
}
