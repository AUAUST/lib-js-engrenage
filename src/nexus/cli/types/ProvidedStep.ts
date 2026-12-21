import type { CommandEntry } from "#nexus/cli/types/CommandEntry.ts";
import type { Origin } from "#nexus/cli/types/Origin.ts";

/**
 * An entry a group provides, read from its origin.
 */
export interface ProvidedStep {
  readonly kind: "entry";
  readonly entry: CommandEntry;
  readonly origin: Origin;
}
