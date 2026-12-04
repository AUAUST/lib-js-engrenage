import { scanTranscriptTail } from "#metalbrain/runtimes/hooks/operations/scanTranscriptTail.ts";
import { findIssuingMessage } from "#metalbrain/runtimes/hooks/utils/findIssuingMessage.ts";
import type { AssistantMessage } from "#metalbrain/runtimes/types/AssistantMessage.ts";
import type { File } from "#types/File.ts";

/**
 * Reads, from a transcript's tail, the assistant message issuing a tool use and
 * the context it gained over the previous message, lengthening the tail until
 * both show; the gain stays unknown past the largest tail. Nothing for a missing
 * transcript or a tool use the tail lacks, as at PreToolUse.
 */
export function readIssuingMessage(
  transcript: File,
  toolUse: string,
): Promise<{ issuing: AssistantMessage; contextGain?: number } | undefined> {
  return scanTranscriptTail(transcript, (text, { whole, last }) => {
    const found = findIssuingMessage(text, toolUse);

    if (found === undefined) {
      return;
    }

    const { issuing, previous } = found;

    if (previous !== undefined) {
      return { issuing, contextGain: issuing.context - previous.context };
    }

    if (whole) {
      return { issuing, contextGain: issuing.context };
    }

    return last ? { issuing } : undefined;
  });
}
