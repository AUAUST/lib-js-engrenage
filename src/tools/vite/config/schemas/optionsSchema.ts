import { custom, optional } from "valibot";

import { closedObjectSchema } from "@auaust/nexus/options";
import { isFunction, isPlainObject } from "@auaust/toolkit";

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
