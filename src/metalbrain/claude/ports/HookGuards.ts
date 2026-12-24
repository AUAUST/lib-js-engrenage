import type { AgentRun, BinaryTrap } from "#metalbrain/runtimes";
import type { Directory } from "#types";

/**
 * The guards only the program hosting metalbrain can give its hooks, each optional
 * and loading its code only when asked, as hooks run on every tool call.
 */
export interface HookGuards {
  /**
   * The part of a shell command skipping the commit gate, or `undefined`.
   * Without it, none is found.
   *
   * @throws {ShellSyntaxError} When the command is not valid shell.
   */
  findGateBypass?(
    command: string,
  ): string | undefined | Promise<string | undefined>;
  /**
   * The shell traps of the host's own binaries, their words read on every shell
   * command. Without it, there is none beside metalbrain's own.
   */
  listBinaryTraps?(): readonly BinaryTrap[] | Promise<readonly BinaryTrap[]>;
  /**
   * Why `run`, working in `directory`, may not stop yet, or `undefined` when it
   * may. Without it, every run stops.
   */
  checkStop?(
    directory: Directory,
    run: Pick<AgentRun, "runtime" | "session" | "agent">,
  ): string | undefined | Promise<string | undefined>;
}
