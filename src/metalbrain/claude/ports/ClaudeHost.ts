import type { ReferenceContext } from "#foundation/references";
import type { ClaudeProject } from "#metalbrain/claude/ports/ClaudeProject.ts";
import type { BinaryTrap } from "#metalbrain/runtimes";
import type { Directory } from "#types";

/**
 * What the Claude Code hook checks ask their host, each answer loading its code
 * only when asked, as hooks run on every tool call.
 */
export interface ClaudeHost {
  /**
   * The part of a shell command skipping the commit gate, or `undefined`.
   *
   * @throws {ShellSyntaxError} When the command is not valid shell.
   */
  findGateBypass(command: string): Promise<string | undefined>;
  /**
   * The shell traps of the host's own binaries, their words read on every
   * shell command.
   */
  readonly binaryTraps: readonly BinaryTrap[];
  /**
   * The context issue references resolve in at `root`.
   */
  loadReferences(root: Directory): Promise<ReferenceContext>;
  /**
   * The project a hook runs in, from any `directory` it holds.
   */
  loadProject(directory: Directory): Promise<ClaudeProject>;
}
