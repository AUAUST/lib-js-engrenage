import type { InstructionEntry } from "#metalbrain/instructions/ports/InstructionEntry.ts";
import type { File } from "#types/File.ts";

/**
 * An instruction registry entry resolved to its Markdown body.
 */
export interface RegisteredInstruction<
  Entry extends InstructionEntry = InstructionEntry,
> {
  readonly entry: Entry;
  /**
   * File of the body.
   */
  readonly source: File;
  /**
   * Package specifier of the body.
   */
  readonly reference: string;
  /**
   * Root of the package shipping the body.
   */
  readonly origin: URL;
  /**
   * Whether the entry's condition holds.
   */
  readonly active: boolean;
  /**
   * Whether a host contributed the entry.
   */
  readonly contributed: boolean;
}
