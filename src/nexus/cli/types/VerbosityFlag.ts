import type { verbosityFlags } from "#nexus/cli/constants.ts";

/**
 * A run option setting the run's verbosity.
 */
export type VerbosityFlag = keyof typeof verbosityFlags;
