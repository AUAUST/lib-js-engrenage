import type { PublishedDraft } from "#tools/github/issues/drafts/types/PublishedDraft.ts";

export interface Resplit {
  readonly draft: PublishedDraft;
  readonly plan: string;
  readonly reason: string;
}
