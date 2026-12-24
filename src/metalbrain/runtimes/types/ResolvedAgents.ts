import type { WordCaps } from "#metalbrain/facts";
import type { Agent } from "#metalbrain/workspace";
import type { Directory, Globs } from "#types";

/**
 * The resolved agent options. `preferred` is `undefined` when unset, and
 * resolution fails when it names a runtime no active extension registers.
 */
export interface ResolvedAgents {
  readonly compass: string | undefined;
  readonly preferred: readonly Agent[] | undefined;
  readonly instructionFiles: Globs;
  /**
   * The globs of the project's code, `undefined` when it states none.
   */
  readonly codeFiles: Globs | undefined;
  readonly snippetsDir: Directory | undefined;
  readonly attribution: boolean | undefined;
  readonly outputLimit: number;
  /**
   * The paths agents may cite in lasting texts, beside those git holds for every
   * checkout, each list in .gitignore syntax from the project root.
   */
  readonly citations: {
    readonly transient: Globs;
    readonly lasting: Globs;
  };
  readonly wordCaps: WordCaps;
}
