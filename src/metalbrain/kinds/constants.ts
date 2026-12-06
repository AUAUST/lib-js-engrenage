import { freeze } from "@auaust/toolkit/object";

import { backlog } from "#metalbrain/backlog/constants";
import { logKinds } from "#metalbrain/logs/constants";
import { recordFileExtension } from "#metalbrain/records/constants";
import type { RecordKind } from "#metalbrain/records";
import type { Globs } from "#types";

export const recordKinds = freeze([
  backlog,
  ...logKinds,
] as const) satisfies readonly RecordKind[];

/**
 * Globs of every agent record file.
 */
export const recordFiles = freeze(
  recordKinds.map(({ location }) => {
    return "directory" in location
      ? `${location.directory}/*${recordFileExtension}`
      : location.file;
  }),
) satisfies Globs;
