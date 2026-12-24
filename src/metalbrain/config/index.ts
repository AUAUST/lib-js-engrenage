export { defineConfig } from "#metalbrain/config/config/defineConfig";

// @barrel types
export type * from "#metalbrain/config/types";
// @end

// @barrel config/schemas
export { metalbrainSchema } from "#metalbrain/config/config/schemas/metalbrainSchema.ts";
// @end

// @barrel operations
export { loadConfig } from "#metalbrain/config/operations/loadConfig.ts";
// @end

// @barrel ports
export type * from "#metalbrain/config/ports";
// @end
