import type { AgentEntry } from "#metalbrain/instructions";
import type { File } from "#types";

/**
 * An active agent of the instruction registry with its body's file and reference,
 * which a skill sharing the body also names.
 */
export interface AgentDefinition {
  readonly entry: AgentEntry;
  readonly source: File;
  readonly reference: string;
}
