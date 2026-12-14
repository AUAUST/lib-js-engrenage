import type { Lazy } from "#foundation/modules";
import type { EntryShape } from "#nexus/extensions";
import type { ResolveCommand } from "#project/package/ports/ResolveCommand.ts";

/**
 * A command a package script runs, whose resolver loads only when sync writes
 * the scripts: a script joins its commands with `&&`, its `main` commands
 * before its `verify` ones, each stage in registration order, and is written
 * only when one resolves.
 *
 * @experimental
 */
export interface ScriptCommand extends EntryShape, Lazy<ResolveCommand> {
  /**
   * Name of the `package.json` script the command joins.
   */
  readonly script: string;
  /**
   * `main` for the work the script exists for, `verify` for the checks after it.
   */
  readonly stage: "main" | "verify";
}

declare global {
  namespace Engrenage {
    interface Slots {
      "package.scripts": ScriptCommand;
    }
  }
}
