import type { IssueLocation } from "#tools/github/issues/contract/index";

export type IssueWriteRecorder = (location: IssueLocation) => void;
