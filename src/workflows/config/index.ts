// @barrel config/definers
export { defineConfig } from "#workflows/config/config/defineConfig";
// @end
export {
  loadConfig,
  loadValidatedConfig,
  validateConfig,
} from "#project/config";
export type { LoadedConfig } from "#project/config";
export type { Resolvable } from "#types/Resolvable.ts";
export type { ExtensionChoice } from "@auaust/nexus/extensions";
export type {
  ListAdjustment,
  ListOption,
  ManagedListOption,
} from "@auaust/nexus/options";

// @barrel types
export type * from "#workflows/config/types";
// @end

// @barrel utils
export { declare } from "#workflows/config/utils/declare.ts";
export { define } from "#workflows/config/utils/define.ts";
// @end
