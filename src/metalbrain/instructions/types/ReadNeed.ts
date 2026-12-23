import type { readNeeds } from "#metalbrain/instructions/constants";

/**
 * When readers read a document or rule: on every run whatever its input, on every
 * session run and by no agent, or otherwise.
 */
export type ReadNeed = (typeof readNeeds)[number];
