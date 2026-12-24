import { picklist } from "valibot";

import { declare } from "#foundation/options";
import {
  defaultSubagentCacheTtl,
  subagentCacheTtls,
} from "#metalbrain/claude/constants";

/**
 * Declares the options Claude Code alone understands, for a host to compose into
 * its config beside those of every runtime.
 */
export function declareClaudeOptions() {
  return {
    subagentCacheTtl: declare(picklist(subagentCacheTtls), {
      description: [
        "Prompt cache lifetime of subagent requests, written to Claude Code's settings.",
        "`1h` keeps a subagent's cache across pauses over five minutes, at a higher write cost.",
      ],
      optional: { value: defaultSubagentCacheTtl },
    }),
  };
}
