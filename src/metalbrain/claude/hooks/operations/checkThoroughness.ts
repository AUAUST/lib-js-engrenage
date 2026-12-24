import { readFirstPrompt } from "#metalbrain/claude/hooks/operations/readFirstPrompt.ts";
import { readLatestContext } from "#metalbrain/claude/hooks/operations/readLatestContext.ts";
import { parseTranscriptLine } from "#metalbrain/claude/hooks/utils/parseTranscriptLine.ts";
import { readPromptText } from "#metalbrain/claude/hooks/utils/readPromptText.ts";
import { resolveTranscript } from "#metalbrain/claude/hooks/utils/resolveTranscript.ts";
import {
  isRecord,
  measureThoroughness,
  readAppendedLines,
  type HookContext,
  type ThoroughnessLevel,
} from "#metalbrain/hooks";
import type { ToolPayload } from "#metalbrain/claude/types";

// @debt reads Claude's transcript entries, whose format Claude does not document as a contract: a caller's message is a prompt not marked meta, or one marked meta with a `coordinator` origin
/**
 * Whether transcript lines hold a message from the agent's caller: a brief, a
 * resume or a message sent while it runs.
 */
function hasCallerMessage(text: string): boolean {
  return text.split("\n").some((line) => {
    const entry = parseTranscriptLine(line);

    const prompt = readPromptText(entry);

    if (!isRecord(entry) || prompt === undefined || prompt === "") {
      return false;
    }

    return (
      entry.isMeta !== true ||
      (isRecord(entry.origin) && entry.origin.kind === "coordinator")
    );
  });
}

/**
 * PreToolUse, for a subagent: what `measureThoroughness` tells it, from
 * its own transcript.
 */
// @debt runs synchronously on every subagent tool call, and a metalbrain hook takes ~167 ms per call; its share of agent wall time is unmeasured
export function checkThoroughness(
  fallback: ThoroughnessLevel,
): (payload: ToolPayload, context: HookContext) => Promise<string | undefined> {
  return async (payload, hook) => {
    const { session, agent } = payload;

    if (agent === undefined) {
      return;
    }

    const file = resolveTranscript(payload);

    // @debt measures the context up to one message late, as Claude Code at times writes the issuing message only after PreToolUse and its payload carries no context size
    const context = await readLatestContext(file);

    if (context !== undefined) {
      return measureThoroughness(
        {
          session,
          agent,
        },
        {
          context,
          async readAppended(offset) {
            const appended = await readAppendedLines(file, offset);

            return appended === undefined
              ? undefined
              : {
                  hasCallerMessage: hasCallerMessage(appended.text),
                  end: appended.end,
                };
          },
          readBrief() {
            return readFirstPrompt(file);
          },
        },
        fallback,
        hook,
      );
    }
  };
}
