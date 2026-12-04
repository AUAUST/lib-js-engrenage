import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import {
  statsDirectory,
  thoroughnessExtension,
} from "#metalbrain/runtimes/hooks/constants.ts";
import { readAppendedLines } from "#metalbrain/runtimes/hooks/operations/readAppendedLines.ts";
import { readFirstPrompt } from "#metalbrain/runtimes/hooks/operations/readFirstPrompt.ts";
import { readLatestContext } from "#metalbrain/runtimes/hooks/operations/readLatestContext.ts";
import { readThoroughnessLimits } from "#metalbrain/runtimes/hooks/operations/readThoroughnessLimits.ts";
import { findBriefLevel } from "#metalbrain/runtimes/hooks/utils/findBriefLevel.ts";
import { isMissingFile } from "#metalbrain/runtimes/hooks/utils/isMissingFile.ts";
import { isRecord } from "#metalbrain/runtimes/hooks/utils/isRecord.ts";
import { parseThoroughnessState } from "#metalbrain/runtimes/hooks/utils/parseThoroughnessState.ts";
import { parseTranscriptLine } from "#metalbrain/runtimes/hooks/utils/parseTranscriptLine.ts";
import { readPromptText } from "#metalbrain/runtimes/hooks/utils/readPromptText.ts";
import { resolveTranscript } from "#metalbrain/runtimes/hooks/utils/resolveTranscript.ts";
import type { HookAction } from "#metalbrain/runtimes/types/HookAction.ts";
import type { ThoroughnessLevel } from "#metalbrain/runtimes/types/ThoroughnessLevel.ts";
import type { ThoroughnessState } from "#metalbrain/runtimes/types/ThoroughnessState.ts";
import type { File } from "#types/File.ts";

async function readState(file: File): Promise<ThoroughnessState | undefined> {
  try {
    return parseThoroughnessState(JSON.parse(await readFile(file, "utf-8")));
  } catch (error) {
    if (isMissingFile(error)) {
      return;
    }

    throw error;
  }
}

/**
 * The level a brief names, otherwise `fallback`.
 */
async function readLevel(
  transcript: File,
  fallback: ThoroughnessLevel,
): Promise<ThoroughnessLevel> {
  return findBriefLevel((await readFirstPrompt(transcript)) ?? "") ?? fallback;
}

/**
 * The warnings a gain calls for: one on reaching the token limit, then one at
 * each further half of it.
 */
function countThresholds(gain: number, limit: number): number {
  return gain < limit ? 0 : Math.floor((gain - limit) / (limit / 2)) + 1;
}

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

async function writeState(file: File, state: ThoroughnessState): Promise<void> {
  await writeFile(file, `${JSON.stringify(state)}\n`);
}

/**
 * PreToolUse, for a subagent: measures the context gained since its current
 * contact opened, at its brief or its caller's latest message, against its
 * `Thoroughness:` level's token limit, else `fallback`'s, and warns each time the
 * gain crosses the limit or each further half: first to finish, then to stop.
 */
// @debt runs synchronously on every subagent tool call, and a metalbrain hook takes ~167 ms per call; its share of agent wall time is unmeasured
export function checkThoroughness(fallback: ThoroughnessLevel): HookAction {
  return async (payload, { root, time }) => {
    const { session, agent } = payload;

    if (agent === undefined) {
      return;
    }

    const transcript = resolveTranscript(payload);

    // @debt measures the context up to one message late, as Claude Code at times writes the issuing message only after PreToolUse and its payload carries no context size
    const context = await readLatestContext(transcript);

    if (context === undefined) {
      return;
    }

    const directory = join(root, statsDirectory, session);

    const file = join(directory, `${agent}${thoroughnessExtension}`);

    const stored = await readState(file);

    const appended = await readAppendedLines(transcript, stored?.scanned ?? 0);

    if (appended === undefined) {
      return;
    }

    if (stored === undefined) {
      const { levels } = await readThoroughnessLimits();

      const level = await readLevel(transcript, fallback);

      await mkdir(directory, { recursive: true });

      await writeState(file, {
        level,
        limit: levels[level],
        warnings: [],
        start: context,
        opened: 0,
        scanned: appended.end,
      });

      return;
    }

    const { level, limit, warnings, start, opened, scanned } = stored;

    if (hasCallerMessage(appended.text)) {
      return void (await writeState(file, {
        ...stored,
        start: context,
        opened: warnings.length,
        scanned: appended.end,
      }));
    }

    const gain = context - start;

    const last = warnings.slice(opened).at(-1);

    if (
      countThresholds(gain, limit) <=
      (last === undefined ? 0 : countThresholds(last.gain, limit))
    ) {
      if (appended.end !== scanned) {
        await writeState(file, { ...stored, scanned: appended.end });
      }

      return;
    }

    await writeState(file, {
      ...stored,
      warnings: [...warnings, { time: new Date(time).toISOString(), gain }],
      scanned: appended.end,
    });

    const past = `Thoroughness warning: ${gain} tokens gained past the ${level} token limit of ${limit}.`;

    return last === undefined
      ? `${past} Finish the step under way, then list what remains: finish it only as Analysis › Thoroughness levels allows, otherwise stop and report as a thoroughness stop.`
      : `${past} Warned again: finish the step under way, then stop and report as a thoroughness stop.`;
  };
}
