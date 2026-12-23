import type { GeneratedFrontmatter } from "#metalbrain/instructions";
import type { File } from "#types";

/**
 * A file a runtime installs for a skill or an agent.
 */
export interface InstructionTemplate {
  readonly file: File;
  /**
   * The whole file as first written.
   */
  readonly content: string;
  /**
   * Reference its block names.
   */
  readonly reference: string;
  readonly body: string;
  /**
   * Frontmatter sync keeps current; none for a supporting file.
   */
  readonly frontmatter?: GeneratedFrontmatter;
  /**
   * The installed skill a supporting file sits beside.
   */
  readonly skillFile?: File;
}
