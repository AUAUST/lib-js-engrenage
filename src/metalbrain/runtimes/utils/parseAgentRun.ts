import {
  array,
  exactOptional,
  integer,
  literal,
  minValue,
  number,
  object,
  optional,
  picklist,
  pipe,
  record,
  string,
  transform,
  union,
  type GenericSchema,
} from "valibot";

import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import {
  agentOutcomes,
  standardTier,
  unknownModel,
} from "#metalbrain/runtimes/constants";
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

const thoroughnessSchema = object({
  level: picklist(thoroughnessLevels),
  limit: number(),
  notice: exactOptional(number()),
  notices: optional(warningsSchema, []),
  warnings: warningsSchema,
});

const runEntries = {
  runtime: string(),
  session: string(),
  agent: string(),
  role: string(),
  stops: count,
  issues: exactOptional(array(string())),
  draft: exactOptional(string()),
  backlog: exactOptional(array(string())),
  outcome: exactOptional(
    union([
      picklist(agentOutcomes),
      pipe(
        literal("budget"),
        transform(() => "thoroughness" as const),
      ),
    ]),
  ),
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
  thoroughness: exactOptional(thoroughnessSchema),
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
const formerIssueEntries = {
  issue: exactOptional(string()),
  carried: exactOptional(array(string())),
};

/**
 * Entries of run files recorded before `thoroughness`, the `budget` outcome
 * naming a thoroughness stop.
 */
const formerThoroughnessEntries = {
  budget: exactOptional(
    pipe(
      object({
        level: picklist(thoroughnessLevels),
        budget: number(),
        warnings: warningsSchema,
      }),
      transform(({ budget, ...thoroughness }) => {
        return {
          ...thoroughness,
          limit: budget,
          notices: [],
        };
      }),
    ),
  ),
};

const modelsSchema = array(
  object({
    model: string(),
    tier: string(),
    calls: optional(count, 0),
    tokens: tokensSchema,
  }),
);

/**
 * Usage recorded before `models`: `tokens` summed every call, `model` named the
 * last one, so the tokens go under an unknown model, which no fact prices.
 */
const formerUsageSchema = pipe(
  object({
    turns: count,
    tokens: tokensSchema,
  }),
  transform(({ turns, tokens }) => {
    return {
      models: [
        {
          model: unknownModel,
          tier: standardTier,
          calls: turns,
          tokens,
        },
      ],
    };
  }),
);

const usageSchema = union([
  object({ models: modelsSchema }),
  formerUsageSchema,
]);

const runSchema: GenericSchema<unknown, Omit<AgentRun, "models">> = pipe(
  object({
    ...runEntries,
    ...formerIssueEntries,
    ...formerThoroughnessEntries,
  }),
  transform(({ issue, carried = [], budget, ...run }) => {
    const former = issue === undefined ? carried : [issue, ...carried];

    return {
      ...run,
      ...(former.length === 0 ? {} : { issues: former }),
      ...(budget === undefined || run.thoroughness !== undefined
        ? {}
        : { thoroughness: budget }),
    };
  }),
);

/**
 * The run a run file's `content` records, files of former releases included.
 *
 * @throws {Error} When `content` is no run file, naming `path`.
 */
export function parseAgentRun(content: string, path: File): AgentRun {
  const value = parseJson(content, path);

  return {
    ...validate(runSchema, value, path),
    ...validate(usageSchema, value, path),
  };
}
