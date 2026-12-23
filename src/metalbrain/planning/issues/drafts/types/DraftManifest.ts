import type { RoadmapEntry } from "#metalbrain/planning/issues/contract";
import type {
  claimStates,
  draftStates,
} from "#metalbrain/planning/issues/drafts/constants";

export interface DraftManifest {
  readonly title: string;
  readonly type: string;
  readonly labels?: readonly string[] | undefined;
  readonly subIssues?: readonly (string | RoadmapEntry)[] | undefined;
  readonly blockedBy?: readonly string[] | undefined;
  readonly state?: (typeof draftStates)[number] | undefined;
  readonly claim?: (typeof claimStates)[number] | undefined;
  readonly resplit?: string | undefined;
  readonly [field: string]: unknown;
}
