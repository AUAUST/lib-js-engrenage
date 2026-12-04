import { isString } from "@auaust/toolkit";

import type { ListedRecord } from "#metalbrain/records/index.ts";

/**
 * The text of a listed backlog entry after its ID, without its category, for
 * output showing the category above it: its title.
 */
export function formatBacklogEntryTitle({ entry }: ListedRecord): string {
  const { title } = entry;

  return isString(title) ? title : "(no title)";
}
