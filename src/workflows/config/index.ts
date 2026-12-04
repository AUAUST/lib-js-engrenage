// @barrel config/definers
export { defineConfig } from "#workflows/config/config/defineConfig.ts";
// @end
export {
  loadConfig,
  loadValidatedConfig,
  validateConfig,
} from "#project/config/index.ts";
export type { LoadedConfig } from "#project/config/index.ts";
export type { Resolvable } from "#types/Resolvable.ts";

// @barrel types
export type * from "#workflows/config/types/ConfigInput.ts";
// @end

// @barrel utils
export { declare } from "#workflows/config/utils/declare.ts";
export { define } from "#workflows/config/utils/define.ts";
// @end
