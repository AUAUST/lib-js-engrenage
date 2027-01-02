import { freeze } from "@auaust/toolkit";

/**
 * Default limits, which the `limits` section overrides.
 */
export const defaultLimits = freeze({
  cognitiveComplexity: 15,
  functionLines: 125,
  fileLines: 350,
  testFileLines: 500,
  privateFunctions: 5,
} as const);
