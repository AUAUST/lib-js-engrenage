import type { SyncFlags } from "#project/sync/ports/SyncFlags.ts";

export type SyncTargetFlags = Readonly<Partial<Record<string, SyncFlags>>>;
