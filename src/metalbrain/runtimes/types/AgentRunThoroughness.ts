import type { ThoroughnessState } from "#metalbrain/hooks";

/**
 * What an agent run's stats keep of its thoroughness state once it ends.
 */
export type AgentRunThoroughness = Pick<
  ThoroughnessState,
  "level" | "limit" | "notice" | "notices" | "warnings"
>;
