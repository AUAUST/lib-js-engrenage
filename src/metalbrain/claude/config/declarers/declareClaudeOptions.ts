import { boolean, picklist } from "valibot";

import { declare, unset } from "#foundation/options";
import {
  defaultSubagentCacheTtl,
  subagentCacheTtls,
} from "#metalbrain/claude/constants";

/**
 * Declares the options Claude Code alone understands, for a host to compose into
 * its config beside those of every runtime.
 */
export function declareClaudeOptions({
  settingsDefault = "kept up to date once it exists",
}: {
  /**
   * What the host does with the settings file when the project states nothing,
   * in the words the option's description gives it.
   */
  readonly settingsDefault?: string;
} = {}) {
  return {
    claudeSettings: declare(boolean(), {
      description: [
        "Whether `.claude/settings.json` (hooks, permissions and attribution) is kept for a project that prefers Claude.",
        "`false` leaves it alone.",
      ],
      optional: unset(settingsDefault),
    }),
    subagentCacheTtl: declare(picklist(subagentCacheTtls), {
      description: [
        "Prompt cache lifetime of subagent requests, written to Claude Code's settings.",
        "`1h` keeps a subagent's cache across pauses over five minutes, at a higher write cost.",
      ],
      optional: { value: defaultSubagentCacheTtl },
    }),
  };
}
