import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import {
  statsDirectory,
  thoroughnessExtension,
} from "#metalbrain/hooks/constants";
import { readThoroughnessLimits } from "#metalbrain/hooks/operations/readThoroughnessLimits.ts";
import { findBriefLevel } from "#metalbrain/hooks/utils/findBriefLevel.ts";
import { isMissingFile } from "#metalbrain/hooks/utils/isMissingFile.ts";
import { parseThoroughnessState } from "#metalbrain/hooks/utils/parseThoroughnessState.ts";
import type {
  HookContext,
  ThoroughnessLevel,
  ThoroughnessState,
  ThoroughnessTranscript,
} from "#metalbrain/hooks/types";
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
 * The warnings a gain calls for: one on reaching the token limit, then one at
 * each further half of it.
 */
function countThresholds(gain: number, limit: number): number {
  return gain < limit ? 0 : Math.floor((gain - limit) / (limit / 2)) + 1;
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
 * Measures the context a subagent gained since its contact opened, at its brief
 * or its caller's latest message, against its `Thoroughness:` level's token
 * limit, else `fallback`'s; notifies it at the notice share, then warns at the
 * limit and each further half: first to finish, then to stop.
 */
export async function measureThoroughness(
  {
    session,
    agent,
  }: {
    /**
     * Names the stats directory holding the subagent's state.
     */
    readonly session: string;
    /**
     * The subagent's ID, naming its state file.
     */
    readonly agent: string;
  },
  transcript: ThoroughnessTranscript,
  fallback: ThoroughnessLevel,
  { root, time }: HookContext,
): Promise<string | undefined> {
  const { context } = transcript;

  const directory = join(root, statsDirectory, session);

  const file = join(directory, `${agent}${thoroughnessExtension}`);

  const stored = await readState(file);

  const appended = await transcript.readAppended(stored?.scanned ?? 0);

  if (appended === undefined) {
    return;
  }

  if (stored === undefined) {
    const { levels, notice } = await readThoroughnessLimits();

    const level = (
      findBriefLevel((await transcript.readBrief()) ?? "") ?? fallback
    );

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

  if (appended.hasCallerMessage) {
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
}
