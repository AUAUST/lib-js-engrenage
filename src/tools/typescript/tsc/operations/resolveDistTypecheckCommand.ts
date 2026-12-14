import { tsdown } from "#constants";
import { createDependencyCommand } from "#project/package";

/**
 * Type-checks the package tsdown builds.
 */
export const resolveDistTypecheckCommand = createDependencyCommand(
  tsdown,
  "engrenage typecheck:dist",
);
