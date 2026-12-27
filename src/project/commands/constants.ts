import { array, custom, object, optional, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { isFunction } from "@auaust/toolkit";

import type { CommandContribution } from "#project/commands/ports";

export const commandContribution: StandardSchemaV1<
  unknown,
  CommandContribution
> = object({
  name: string(),
  aliases: optional(array(string())),
  load: custom<CommandContribution["load"]>(
    isFunction,
    "Expected a load function",
  ),
});
