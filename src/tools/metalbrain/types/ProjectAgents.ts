import type { SourceAgents } from "#metalbrain/commands";
import type { Gate } from "#tools/metalbrain/types/Gate.ts";

/**
 * The resolved `agents` config section: metalbrain's options and those
 * engrenage adds.
 */
export interface ProjectAgents extends SourceAgents {
  readonly gate: Gate;
}
