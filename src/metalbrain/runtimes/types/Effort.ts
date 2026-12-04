import type { efforts } from "#metalbrain/runtimes/constants.ts";

/**
 * Reasoning effort an agent definition requests.
 */
export type Effort = (typeof efforts)[number];
