import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import {
  statsDirectory,
  thoroughnessExtension,
} from "#metalbrain/runtimes/hooks/constants";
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
import type {
  HookAction,
  ThoroughnessLevel,
  ThoroughnessState,
} from "#metalbrain/runtimes/types";
import type { File } from "#types";

const stopForms = "To stop, open your report with `Thoroughness stop: remainder` when what remains continues an outcome your changes deliver or have begun, a design without code beginning none, otherwise with `Thoroughness stop: split`; then give the changes settled, each half-done one with its files and failing checks, and what remains as whole outcomes.";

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

/**
 * The notice's share of the limit once a contact neither notified nor
 * warned has gained it.
 */
function findDueNotice(
  { notice, limit, warnings, opened, noticed }: ThoroughnessState,
  gain: number,
): number | undefined {
  return notice !== undefined &&
    !noticed &&
    warnings.length === opened &&
    gain >= notice * limit
    ? notice
    : undefined;
}

async function writeState(file: File, state: ThoroughnessState): Promise<void> {
  await writeFile(file, `${JSON.stringify(state)}\n`);
}

/**
 * PreToolUse, for a subagent: measures the context gained since its contact
 * opened, at its brief or its caller's latest message, against its `Thoroughness:`
 * level's token limit, else `fallback`'s; notifies it at the notice share, then
 * warns at the limit and each further half: first to finish, then to stop.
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
      const { levels, notice } = await readThoroughnessLimits();

      const level = await readLevel(transcript, fallback);

      await mkdir(directory, { recursive: true });

      await writeState(file, {
        level,
        limit: levels[level],
        ...(notice === undefined ? {} : { notice }),
        notices: [],
        warnings: [],
        start: context,
        opened: 0,
        noticed: false,
        scanned: appended.end,
      });

      return;
    }

    const { level, limit, notices, warnings, start, opened, scanned } = stored;

    if (hasCallerMessage(appended.text)) {
      return void (await writeState(file, {
        ...stored,
        start: context,
        opened: warnings.length,
        noticed: false,
        scanned: appended.end,
      }));
    }

    const gain = context - start;

    const last = warnings.slice(opened).at(-1);

    const given = { time: new Date(time).toISOString(), gain };

    if (
      countThresholds(gain, limit) <=
      (last === undefined ? 0 : countThresholds(last.gain, limit))
    ) {
      const share = findDueNotice(stored, gain);

      if (share !== undefined) {
        await writeState(file, {
          ...stored,
          notices: [...notices, given],
          noticed: true,
          scanned: appended.end,
        });

        return `Thoroughness notice: ${gain} tokens gained, past ${Math.round(share * 100)}% of the ${level} token limit of ${limit}. Based on what you've gathered, settle now on the scope of the remaining work.`;
      }

      if (appended.end !== scanned) {
        await writeState(file, { ...stored, scanned: appended.end });
      }

      return;
    }

    await writeState(file, {
      ...stored,
      warnings: [...warnings, given],
      scanned: appended.end,
    });

    const past = `Thoroughness warning: ${gain} tokens gained past the ${level} token limit of ${limit}.`;

    return last === undefined
      ? `${past} List what remains. When all of it is inside your task, or check failures your changes caused, each with its change decided, finish that list only, stopping at work off it or a fix its check rejects twice. Otherwise stop now. ${stopForms}`
      : `${past} Warned again: stop now. ${stopForms}`;
  };
}
