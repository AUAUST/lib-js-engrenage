import type { GithubClient } from "#metalbrain/planning/issues/api";
import type { IssueLocation } from "#metalbrain/planning/issues/contract";
import type { IssueLookup } from "#metalbrain/planning/issues/drafts/apis";
import type { DraftsContext } from "#metalbrain/planning/issues/drafts/types/DraftsContext.ts";
import type { PublishedDraft } from "#metalbrain/planning/issues/drafts/types/PublishedDraft.ts";
import type { PlanningHost } from "#metalbrain/planning/issues/host";

export interface Publication {
  readonly host: PlanningHost;
  readonly context: DraftsContext;
  readonly client: GithubClient;
  readonly lookup: IssueLookup;
  readonly drafts: readonly PublishedDraft[];
  readonly numbers: Map<string, IssueLocation>;
}
