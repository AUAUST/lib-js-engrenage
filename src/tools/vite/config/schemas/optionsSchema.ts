import { custom, optional } from "valibot";

import { isFunction, isPlainObject } from "@auaust/toolkit";

import { closedObjectSchema } from "#foundation/options";
import type { LoadedConfig } from "#project/config";
import type { Config, ConfigEnv } from "#tools/vite/types";
import type { Resolvable } from "#types";

function isResolvable(input: unknown): boolean {
  return isPlainObject(input) || isFunction(input);
}

export const optionsSchema = closedObjectSchema({
  test: optional(
    custom<Resolvable<Config, [LoadedConfig, ConfigEnv]>>(isResolvable),
  ),
});
