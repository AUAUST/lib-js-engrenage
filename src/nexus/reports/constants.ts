import type { Reporter } from "#nexus/reports/ports/Reporter.ts";
import type { ReportLevel } from "#nexus/reports/types/ReportLevel.ts";

export const verbosityLevels = [
  "silent",
  "important",
  "default",
  "info",
  "debug",
] as const;

export const reportLevels = {
  error: "important",
  warn: "important",
  complete: "important",
  log: "default",
  info: "info",
  debug: "debug",
} as const satisfies Record<keyof Reporter, ReportLevel>;
