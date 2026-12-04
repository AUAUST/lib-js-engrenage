import type { SyncFlags } from "#project/sync/ports";

export type SyncTargetFlags = Readonly<Partial<Record<string, SyncFlags>>>;
