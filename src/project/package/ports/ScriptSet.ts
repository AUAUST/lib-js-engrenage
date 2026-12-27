import type { EntryShape } from "@auaust/nexus/extensions";

import type { Lazy } from "#foundation/modules";
import type { ResolveScriptSet } from "#project/package/ports/ResolveScriptSet.ts";

/**
 * Package scripts known only once sync resolves them, each running
 * `<runner> <name>` and owning its entry alone.
 *
 * @throws {Error} At sync, when another contribution also gives one
 * of its scripts.
 * @experimental
 */
export interface ScriptSet extends EntryShape, Lazy<ResolveScriptSet> {
  /**
   * Always `main`: each script runs only its own command.
   */
  readonly stage: "main";
  /**
   * The command each script runs, followed by the script's name.
   */
  readonly runner: string;
  /**
   * How the project runs each script, which pnpm's builtin names would break.
   */
  readonly promise: "pnpm <name>";
}
