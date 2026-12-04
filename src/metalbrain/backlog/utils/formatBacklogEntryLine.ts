import { isString } from "@auaust/toolkit";

import type { ListedRecord } from "#metalbrain/records/index.ts";

/**
 * The text of a listed backlog entry after its ID: its category and its title.
 */
export function formatBacklogEntryLine({ group, entry }: ListedRecord): string {
  const { title } = entry;

  return `${group}: ${isString(title) ? title : "(no title)"}`;
}
