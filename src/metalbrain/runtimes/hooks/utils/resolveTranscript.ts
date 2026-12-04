import { basename, dirname, join } from "node:path";

import type { ToolPayload } from "#metalbrain/runtimes/types/ToolPayload.ts";
import type { File } from "#types/File.ts";

/**
 * The transcript of the agent issuing a tool call: the session's own, or its
 * subagent's beside it.
 */
export function resolveTranscript({
  transcript,
  agent,
}: Pick<ToolPayload, "transcript" | "agent">): File {
  return agent === undefined
    ? transcript
    : join(
        dirname(transcript),
        basename(transcript, ".jsonl"),
        "subagents",
        `agent-${agent}.jsonl`,
      );
}
