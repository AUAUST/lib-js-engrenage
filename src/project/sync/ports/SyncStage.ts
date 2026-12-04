import type { syncStages } from "#project/sync/constants";

/**
 * When a sync target runs: `generate` targets first, after the last of which the
 * config forgets its resolved sections; `fill` targets also run in a sync naming
 * other targets, completing what those write.
 */
export type SyncStage = (typeof syncStages)[number];
