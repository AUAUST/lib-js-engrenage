import { vitestCoverageIstanbul } from "#constants";
import { createDependencyCommand } from "#project/package";

/**
 * Measures coverage with the Istanbul provider installed.
 */
export const resolveCoverageCommand = createDependencyCommand(
  vitestCoverageIstanbul,
  "engrenage vitest:coverage",
);
