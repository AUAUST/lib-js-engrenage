import type { IssueLocation } from "#metalbrain/planning/issues/contract";

export type IssueWriteRecorder = (location: IssueLocation) => void;
