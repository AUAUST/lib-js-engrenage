import type { Agent } from "@auaust/metalbrain/workspace";

import type { Gate } from "#tools/metalbrain/types/Gate.ts";
import type { Globs } from "#types";

/**
 * The resolved `agents` config section: the options engrenage uses itself.
 */
export interface ProjectAgents {
  readonly preferred: readonly Agent[] | undefined;
  readonly attribution: boolean | undefined;
  readonly instructionFiles: Globs;
  readonly gate: Gate;
}
