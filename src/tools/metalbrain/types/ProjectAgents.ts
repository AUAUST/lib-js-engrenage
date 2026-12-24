import type { SubagentCacheTtl } from "#metalbrain/claude";
import type { ResolvedAgents } from "#metalbrain/runtimes";
import type { Gate } from "#tools/metalbrain/types/Gate.ts";

/**
 * The resolved `agents` config section: metalbrain's options and those
 * engrenage adds.
 */
export interface ProjectAgents extends ResolvedAgents {
  readonly claudeSettings: boolean | undefined;
  readonly subagentCacheTtl: SubagentCacheTtl;
  readonly gate: Gate;
}
