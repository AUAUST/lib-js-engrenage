import { dirname, join } from "node:path";

import type { File } from "#types/File.ts";

/**
 * Where Claude Code writes a subagent's transcript, for hook payloads omitting it.
 */
export function resolveClaudeAgentTranscript(run: {
  /**
   * The session the subagent runs in.
   */
  session: string;
  /**
   * The subagent's ID.
   */
  agent: string;
  /**
   * The transcript of the session's main agent.
   */
  transcript: File;
}): File {
  return join(
    dirname(run.transcript),
    run.session,
    "subagents",
    `agent-${run.agent}.jsonl`,
  );
}
