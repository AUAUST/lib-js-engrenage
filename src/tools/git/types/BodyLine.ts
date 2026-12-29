import type { CommitReference } from "#foundation/references";

/**
 * A body line of a commit message, with its references when it holds nothing
 * else and each names a known repository.
 */
export interface BodyLine {
  readonly text: string;
  readonly references: readonly CommitReference[];
}
