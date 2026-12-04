import type { IssueLocation } from "#tools/github/issues/contract/index.ts";

export type IssueWriteRecorder = (location: IssueLocation) => void;
