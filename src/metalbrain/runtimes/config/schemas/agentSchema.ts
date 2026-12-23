import {
  array,
  boolean,
  function_,
  integer,
  literal,
  minValue,
  number,
  optional,
  picklist,
  pipe,
  record,
  string,
} from "valibot";

import { closedObjectSchema } from "#foundation/options";
import { readNeeds } from "#metalbrain/instructions/constants";
import { efforts } from "#metalbrain/runtimes/constants";
import { thoroughnessLevels } from "#metalbrain/runtimes/hooks";

const effortSchema = picklist(efforts);

// @debt validates an agent registry entry, which no option declares, so it sits outside its role's contract
export const agentSchema = closedObjectSchema({
  kind: literal("agent"),
  category: string(),
  default: optional(boolean()),
  when: optional(function_()),
  body: optional(string()),
  readings: optional(record(string(), picklist(readNeeds))),
  name: string(),
  description: string(),
  model: optional(string()),
  effort: optional(effortSchema),
  // @debt the keys restate the `complexity` option meanings the GitHub issue contract owns.
  efforts: optional(
    closedObjectSchema({
      trivial: optional(effortSchema),
      involved: optional(effortSchema),
      complex: optional(effortSchema),
    }),
  ),
  // @debt `tools` and `disallowedTools` name Claude Code tools, so the shared agent definition carries one runtime's vocabulary.
  tools: optional(array(string())),
  disallowedTools: optional(array(string())),
  gate: optional(boolean()),
  thoroughness: optional(picklist(thoroughnessLevels)),
  ceiling: optional(pipe(number(), integer(), minValue(1))),
});
