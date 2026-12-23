import type { LoadActivation } from "#metalbrain/instructions/types/LoadActivation.ts";
import type { LoadReader } from "#metalbrain/instructions/types/LoadReader.ts";

/**
 * One section a reader loads on one activation. `source` and `section` identify
 * its text, which a sum counts once.
 */
export interface Load {
  readonly reader: LoadReader;
  readonly activation: LoadActivation;
  /**
   * Whether the reader reads the section on every such activation, or only when
   * the text naming it says so.
   */
  readonly need: "always" | "condition";
  /**
   * Package specifier of a shipped text, project path of any other.
   */
  readonly source: string;
  /**
   * The headings leading to the section, empty before the first one.
   */
  readonly section: readonly string[];
  /**
   * Package shipping the text, none for the project's own.
   */
  readonly contributor: string | undefined;
  /**
   * Whether a rule generator wrote the text.
   */
  readonly generated: boolean;
  /**
   * Rendered words of the section, without its subsections, frontmatter
   * or markers.
   */
  readonly words: number;
}
