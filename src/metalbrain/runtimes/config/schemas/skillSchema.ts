import {
  array,
  boolean,
  integer,
  looseObject,
  minValue,
  number,
  optional,
  picklist,
  pipe,
  strictObject,
  string,
} from "valibot";

import { efforts } from "#metalbrain/runtimes/constants.ts";
import { thoroughnessLevels } from "#metalbrain/runtimes/hooks/index.ts";

const effortSchema = picklist(efforts);

// @debt validates the agent of a skill registry entry, which no option declares, so it sits outside its role's contract
export const skillSchema = looseObject({
  agent: optional(
    strictObject({
      name: string(),
      description: string(),
      model: optional(string()),
      effort: optional(effortSchema),
      // @debt the keys restate the `complexity` option meanings the GitHub issue contract owns.
      efforts: optional(
        strictObject({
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
    }),
  ),
});
