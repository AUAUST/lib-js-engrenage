import type { SubagentCacheTtl } from "#metalbrain/claude";
import type { ResolvedAgents } from "#metalbrain/runtimes";

/**
 * The options on agents a project's config states, their defaults applied.
 */
export interface SourceAgents extends ResolvedAgents {
  /**
   * Whether the Claude Code settings are kept, `undefined` when unset and
   * `false` to leave them alone.
   */
  readonly claudeSettings: boolean | undefined;
  /**
   * The prompt cache lifetime written to the Claude Code settings.
   */
  readonly subagentCacheTtl: SubagentCacheTtl;
}
