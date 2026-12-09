import type { SourceComment } from "#metalbrain/debt/ports/SourceComment.ts";

/**
 * Reads the comments of every file of the project its host checks, each through
 * its language's comment syntax, filled by the host.
 */
export type CommentLister = () => Promise<readonly SourceComment[]>;
