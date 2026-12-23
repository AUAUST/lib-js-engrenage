import type { Load } from "#metalbrain/instructions/types/Load.ts";

/**
 * What each reader of one runtime loads, one load per reader, activation
 * and section.
 */
export type LoadPlan = readonly Load[];
