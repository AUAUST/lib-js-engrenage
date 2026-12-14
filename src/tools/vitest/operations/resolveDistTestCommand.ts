import { tsdown } from "#constants";
import { createDependencyCommand } from "#project/package";

/**
 * Tests the package tsdown builds.
 */
export const resolveDistTestCommand = createDependencyCommand(
  tsdown,
  "engrenage vitest:dist",
);
