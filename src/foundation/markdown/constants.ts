import { freeze } from "@auaust/toolkit/object";

/**
 * The texts opening and closing a Markdown comment, an HTML comment.
 */
export const markdownComment = freeze(["<!--", "-->"] as const);
