import type { IssueLocation } from "#tools/github/issues/contract";

export type IssueWriteRecorder = (location: IssueLocation) => void;
