import type { Filesystem } from "#metalbrain/files";
import type { HarnessFiles } from "#metalbrain/instructions";

/**
 * Lists the instruction files a runtime loads by itself, for the session and
 * each agent installed in the project.
 */
export type RuntimeFiles = (filesystem: Filesystem) => Promise<HarnessFiles>;
