/**
 * Permission rules of Claude Code's settings, by the list holding each.
 */
export type ClaudePermissions = Readonly<
  Partial<Record<"allow" | "ask" | "deny", readonly string[]>>
>;
