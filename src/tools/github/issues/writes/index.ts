// @barrel operations
export { closeIssue } from "#tools/github/issues/writes/operations/closeIssue.ts";
export { commentIssue } from "#tools/github/issues/writes/operations/commentIssue.ts";
export { writeIssueComment } from "#tools/github/issues/writes/operations/writeIssueComment.ts";
// @end

// @barrel types
export type * from "#tools/github/issues/writes/types/CloseReason.ts";
export type * from "#tools/github/issues/writes/types/CommentWrite.ts";
// @end
