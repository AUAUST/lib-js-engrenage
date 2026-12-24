import type { ReferenceContext } from "#foundation/references";
import type { ClaudeProject } from "#metalbrain/claude/ports/ClaudeProject.ts";
import type { HookGuards } from "#metalbrain/claude/ports/HookGuards.ts";
import type { Directory } from "#types";

/**
 * What the Claude Code hook checks ask their host, each answer loading its code
 * only when asked, as hooks run on every tool call.
 */
export interface ClaudeHost {
  /**
   * The guards the host gives the project holding `directory`, which may
   * lie in a dependency.
   */
  loadGuards(directory: Directory): Promise<HookGuards>;
  /**
   * The context issue references resolve in at `root`.
   */
  loadReferences(root: Directory): Promise<ReferenceContext>;
  /**
   * The project a hook runs in, from any `directory` it holds.
   */
  loadProject(directory: Directory): Promise<ClaudeProject>;
}
