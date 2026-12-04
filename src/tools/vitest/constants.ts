import { freeze } from "@auaust/toolkit/object";

import type { Glob } from "#types/Glob.ts";

/**
 * Vitest mode running the tests against the build output instead of the sources.
 */
export const buildMode = "build";

/**
 * Coverage provider of every test run.
 */
export const defaultCoverageProvider = "istanbul";

/**
 * Vitest plugin failing a source test run whose self-imports resolve
 * to built files.
 */
export const outDirGuard = "out-dir-guard";

/**
 * Vitest plugin failing a build test run that imports sources.
 */
export const sourceGuard = "source-guard";

/**
 * Vitest plugins the `plugins` option may turn off.
 */
export const pluginNames = freeze([outDirGuard, sourceGuard] as const);

/**
 * Vitest commands selecting each mode, which commands running a fixed mode drop
 * from their arguments.
 */
export const vitestModes: Readonly<
  Record<"run" | "watch", readonly string[]>
> = freeze({
  run: freeze(["run"]),
  watch: freeze(["watch", "dev"]),
});

/**
 * Extensions a test file may take, as a glob suffix.
 */
export const vitestTestExtension = ".?(c|m)[jt]s?(x)" satisfies Glob;

export { project as pluginPrefix, vitest } from "#constants";
