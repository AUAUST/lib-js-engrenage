import type { PublishedDraft } from "#metalbrain/planning/issues/drafts/types/PublishedDraft.ts";

export interface Resplit {
  readonly draft: PublishedDraft;
  readonly plan: string;
  readonly reason: string;
}
