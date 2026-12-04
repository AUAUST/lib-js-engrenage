import type { DataEntry } from "#nexus/reports/types/DataEntry.ts";
import type { LineEntry } from "#nexus/reports/types/LineEntry.ts";
import type { ListEntry } from "#nexus/reports/types/ListEntry.ts";
import type { StackEntry } from "#nexus/reports/types/StackEntry.ts";
import type { TableEntry } from "#nexus/reports/types/TableEntry.ts";
import type { TitleEntry } from "#nexus/reports/types/TitleEntry.ts";
import type { TreeEntry } from "#nexus/reports/types/TreeEntry.ts";

/**
 * An entry a command reports at any level.
 */
export type ReportContent =
  | LineEntry
  | TitleEntry
  | ListEntry
  | TableEntry
  | TreeEntry
  | StackEntry
  | DataEntry;
