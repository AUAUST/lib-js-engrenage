import { freeze } from "@auaust/toolkit/object";

import { backlog } from "#metalbrain/backlog/constants.ts";
import { legacyLogs, logKinds } from "#metalbrain/logs/constants.ts";
import { recordFileExtension } from "#metalbrain/records/constants.ts";
import type { RecordKind } from "#metalbrain/records/index.ts";
import type { Globs } from "#types/Globs.ts";

export const recordKinds = freeze([
  backlog,
  ...logKinds,
] as const) satisfies readonly RecordKind[];

/**
 * Globs of every agent record file, the legacy logs included.
 */
export const recordFiles = freeze([
  ...legacyLogs.map(({ file }) => file),
  ...recordKinds.map(({ location }) => {
    return "directory" in location
      ? `${location.directory}/*${recordFileExtension}`
      : location.file;
  }),
]) satisfies Globs;
