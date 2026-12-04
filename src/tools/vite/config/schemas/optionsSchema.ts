import { custom, optional, strictObject } from "valibot";

import { isFunction, isPlainObject } from "@auaust/toolkit";

import type { LoadedConfig } from "#project/config/index.ts";
import type { Config } from "#tools/vite/types/Config.ts";
import type { ConfigEnv } from "#tools/vite/types/ConfigEnv.ts";
import type { Resolvable } from "#types/Resolvable.ts";

function isResolvable(input: unknown): boolean {
  return isPlainObject(input) || isFunction(input);
}

export const optionsSchema = strictObject({
  test: optional(
    custom<Resolvable<Config, [LoadedConfig, ConfigEnv]>>(isResolvable),
  ),
});
