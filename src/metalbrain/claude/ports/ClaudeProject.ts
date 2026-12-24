import type { InstructionRegistry } from "#metalbrain/instructions";
import type { BriefHost } from "#metalbrain/planning";
import type { CitationPolicy } from "#metalbrain/records";
import type { Directory, File } from "#types";

/**
 * What the Claude Code hook checks read of a project, each part loaded only
 * when a check asks for it.
 */
export interface ClaudeProject extends BriefHost {
  /**
   * The project's own root, whichever of its directories the hook ran in.
   */
  readonly root: Directory;
  /**
   * The `agents.outputLimit` option.
   */
  loadOutputLimit(): Promise<number>;
  /**
   * Which paths issue writes may cite.
   */
  loadCitations(): Promise<CitationPolicy>;
  /**
   * The registry stating each agent's thoroughness ceiling.
   */
  loadInstructions(): Promise<InstructionRegistry>;
  /**
   * The lint reports of an edited file no fix settles, or `undefined`.
   */
  lintEdit(file: File): Promise<string | undefined>;
}
