import type { DataEntry } from "#nexus/entries/types/DataEntry.ts";
import type { LineEntry } from "#nexus/entries/types/LineEntry.ts";
import type { ListEntry } from "#nexus/entries/types/ListEntry.ts";
import type { StackEntry } from "#nexus/entries/types/StackEntry.ts";
import type { TableEntry } from "#nexus/entries/types/TableEntry.ts";
import type { TitleEntry } from "#nexus/entries/types/TitleEntry.ts";
import type { TreeEntry } from "#nexus/entries/types/TreeEntry.ts";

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
