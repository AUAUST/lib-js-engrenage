import type { InstructionEntry } from "#metalbrain/instructions/ports";
import type { Contribution } from "#nexus/extensions";

interface Source {
  readonly name: string;
  readonly root?: URL;
  readonly when?: unknown;
}

type Contributions = readonly Contribution<Source, InstructionEntry>[];

/**
 * The registry of extensions, read for the instructions they contribute.
 */
export interface InstructionSlot<Scope> {
  contributions(
    slot: "agents.instructions",
    scope: Scope,
  ): Promise<Contributions>;
  registered(slot: "agents.instructions"): Contributions;
  leftOut(slot: "agents.instructions"): Contributions;
}
