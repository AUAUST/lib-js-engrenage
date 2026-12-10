import type { File } from "#types";

export const baselineFile = "baseline.json" satisfies File;

/**
 * The detection every jscpd run adds to exact clones, by the kind of clone each
 * setting reports: its jscpd option and the arguments setting it.
 */
export const cloneDetection = {
  renamed: {
    option: "--ignore-identifiers",
    args: ["--ignore-identifiers=consistent"],
  },
  gap: {
    option: "--max-gap-lines",
    args: ["--max-gap-lines", "3"],
  },
  ast: {
    option: "--similarity",
    args: ["--similarity"],
  },
} as const;

export { jscpd } from "#constants";
