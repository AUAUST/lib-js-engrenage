import {
  array,
  exactOptional,
  integer,
  minValue,
  number,
  object,
  optional,
  picklist,
  pipe,
  record,
  string,
  transform,
  type GenericSchema,
} from "valibot";

import { readTextFile } from "#foundation/filesystem";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { agentOutcomes } from "#metalbrain/runtimes/constants";
import { thoroughnessLevels } from "#metalbrain/runtimes/hooks";
import type { AgentRun } from "#metalbrain/runtimes/types";
import type { File } from "#types";

const count = pipe(number(), integer(), minValue(0));

const tokensSchema = object({
  input: count,
  cacheRead: count,
  cacheWrite5m: count,
  cacheWrite1h: count,
  output: count,
});

const cacheLossSchema = object({
  count,
  tokens: count,
});

const warningsSchema = array(
  object({
    time: string(),
    gain: number(),
  }),
);

const runEntries = {
  runtime: string(),
  session: string(),
  agent: string(),
  role: string(),
  stops: count,
  issues: exactOptional(array(string())),
  draft: exactOptional(string()),
  backlog: exactOptional(array(string())),
  outcome: exactOptional(picklist(agentOutcomes)),
  started: exactOptional(string()),
  ended: exactOptional(string()),
  turns: count,
  tools: record(string(), count),
  startContext: count,
  peakContext: count,
  results: exactOptional(
    record(
      string(),
      object({
        count,
        chars: count,
      }),
    ),
  ),
  largestResults: exactOptional(
    array(
      object({
        family: string(),
        chars: count,
        call: count,
      }),
    ),
  ),
  thinking: exactOptional(count),
  batched: exactOptional(count),
  gaps: exactOptional(
    object({
      under1m: count,
      upTo5m: count,
      upTo60m: count,
      over60m: count,
    }),
  ),
  ttl5m: exactOptional(cacheLossSchema),
  misses: exactOptional(cacheLossSchema),
  thoroughness: exactOptional(
    object({
      level: picklist(thoroughnessLevels),
      limit: number(),
      warnings: warningsSchema,
    }),
  ),
  compactions: exactOptional(
    array(
      object({
        at: string(),
        trigger: string(),
        before: count,
        after: count,
      }),
    ),
  ),
};

/**
 * Entries of run files recorded before `issues`, which holds both since.
 */
const formerEntries = {
  issue: exactOptional(string()),
  carried: exactOptional(array(string())),
};

const runSchema: GenericSchema<unknown, AgentRun> = pipe(
  object({
    ...runEntries,
    ...formerEntries,
    models: array(
      object({
        model: string(),
        tier: string(),
        calls: optional(count, 0),
        tokens: tokensSchema,
      }),
    ),
  }),
  transform(({ issue, carried = [], ...run }) => {
    const former = issue === undefined ? carried : [issue, ...carried];

    return former.length === 0 ? run : { ...run, issues: former };
  }),
);

export async function readAgentRun(path: File): Promise<AgentRun | undefined> {
  const content = await readTextFile(path);

  return content === undefined
    ? undefined
    : validate(runSchema, parseJson(content, path), path);
}
