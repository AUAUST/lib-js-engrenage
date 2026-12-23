import type { InstructionEntry } from "#metalbrain/instructions/ports";

/**
 * An instruction registry entry a host contributes, with the root of the package
 * shipping its Markdown body.
 */
export interface ContributedInstruction {
  readonly entry: InstructionEntry;
  readonly origin: URL;
  /**
   * Whether the host applies the entry to the project, `true` without it; an
   * inactive entry stays registered, installed nowhere.
   */
  readonly active?: boolean;
  /**
   * Whether the host registers the entry in every project, as metalbrain its
   * built-in entries, `false` without it.
   */
  readonly standing?: boolean;
}
