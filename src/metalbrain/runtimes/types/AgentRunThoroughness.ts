import type { ThoroughnessState } from "#metalbrain/runtimes/types/ThoroughnessState.ts";

/**
 * What an agent run's stats keep of its thoroughness state once it ends.
 */
export type AgentRunThoroughness = Pick<
  ThoroughnessState,
  "level" | "limit" | "notice" | "notices" | "warnings"
>;
