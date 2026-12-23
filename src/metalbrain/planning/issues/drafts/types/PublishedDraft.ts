import type {
  ContractMeaning,
  FetchedIssue,
  IssueAccess,
  IssueContract,
} from "#metalbrain/planning/issues/contract";
import type { Draft } from "#metalbrain/planning/issues/drafts/types/Draft.ts";
import type { DraftManifest } from "#metalbrain/planning/issues/drafts/types/DraftManifest.ts";
import type { ManifestTarget } from "#metalbrain/planning/issues/drafts/types/ManifestTarget.ts";

export interface PublishedDraft {
  stem: string;
  readonly origin: string;
  body: string;
  remote: FetchedIssue | undefined;
  ancestors: readonly string[];
  readonly draft: Draft;
  manifest: DraftManifest;
  readonly target: ManifestTarget;
  readonly access: IssueAccess;
  readonly meaning: ContractMeaning | undefined;
  readonly contract: IssueContract | undefined;
}
