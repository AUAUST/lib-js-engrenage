// @barrel setup
export { createVitestConfigStep } from "#tools/vitest/setup/createVitestConfigStep.ts";
export { createVitestCoverageStep } from "#tools/vitest/setup/createVitestCoverageStep.ts";
export { createVitestStep } from "#tools/vitest/setup/createVitestStep.ts";
// @end

// @barrel config/definers
export { defineVitestConfig } from "#tools/vitest/config/defineVitestConfig.ts";
// @end

export { createVitestConfig } from "#tools/vitest/operations/createVitestConfig.ts";
export { createVitestLayer } from "#tools/vitest/operations/createVitestLayer.ts";
export { resolveVitestArguments } from "#tools/vitest/operations/resolveVitestArguments.ts";
export { resolveVitestCoverageArguments } from "#tools/vitest/operations/resolveVitestCoverageArguments.ts";
export { resolveVitestDistArguments } from "#tools/vitest/operations/resolveVitestDistArguments.ts";
export { resolveVitestWatchArguments } from "#tools/vitest/operations/resolveVitestWatchArguments.ts";
export { createOutDirGuard } from "#tools/vitest/plugins/createOutDirGuard.ts";
export { createSourceGuard } from "#tools/vitest/plugins/createSourceGuard.ts";

// @barrel types
export type * from "#tools/vitest/types/Config.ts";
export type * from "#tools/vitest/types/ConfigFn.ts";
export type * from "#tools/vitest/types/Options.ts";
// @end
