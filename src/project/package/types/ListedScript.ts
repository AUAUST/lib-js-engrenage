import type { ScriptPromise } from "#project/package/types/ScriptPromise.ts";

/**
 * A command one contribution gives a package script, before the commands given
 * to the same script join.
 */
export interface ListedScript {
  readonly script: string;
  readonly command: string;
  readonly promise: ScriptPromise;
  /**
   * What gives the command, named in errors: the contributing extension, and for
   * a script set the origin it states.
   */
  readonly origin: string;
}
