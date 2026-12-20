import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";

import { isMissingFile } from "#metalbrain/runtimes/hooks/utils/isMissingFile.ts";
import { isRecord } from "#metalbrain/runtimes/hooks/utils/isRecord.ts";
import { parseTranscriptLine } from "#metalbrain/runtimes/hooks/utils/parseTranscriptLine.ts";
import { readPromptText } from "#metalbrain/runtimes/hooks/utils/readPromptText.ts";
import type { File } from "#types";

// @debt reads Claude's transcript entries, whose format Claude does not document as a contract: a subagent's brief is its first user entry with text not marked meta
/**
 * Reads the first user prompt of a transcript, past the attachments and harness
 * reminders that may precede it; nothing for a transcript missing or without one.
 */
export async function readFirstPrompt(
  transcript: File,
): Promise<string | undefined> {
  const lines = createInterface({
    input: createReadStream(transcript, "utf-8"),
    crlfDelay: Infinity,
  });

  try {
    for await (const line of lines) {
      const entry = parseTranscriptLine(line);

      const prompt = readPromptText(entry);

      if (
        isRecord(entry) &&
        entry.isMeta !== true &&
        prompt !== undefined &&
        prompt !== ""
      ) {
        return prompt;
      }
    }
  } catch (error) {
    if (isMissingFile(error)) {
      return;
    }

    throw error;
  } finally {
    lines.close();
  }
}
