import type { LoadedConfig } from "#project/config/index.ts";
import type { GithubClient } from "#tools/github/issues/api/index.ts";
import type { IssueLocation } from "#tools/github/issues/contract/index.ts";
import type { IssueLookup } from "#tools/github/issues/drafts/apis/IssueLookup.ts";
import type { DraftsContext } from "#tools/github/issues/drafts/types/DraftsContext.ts";
import type { PublishedDraft } from "#tools/github/issues/drafts/types/PublishedDraft.ts";

export interface Publication {
  readonly config: LoadedConfig;
  readonly context: DraftsContext;
  readonly client: GithubClient;
  readonly lookup: IssueLookup;
  readonly drafts: readonly PublishedDraft[];
  readonly numbers: Map<string, IssueLocation>;
}
