import {
  strictObject,
  type ObjectEntries,
  type StrictObjectIssue,
  type StrictObjectSchema,
} from "valibot";

/**
 * Accepts an object of `entries` alone, naming each unknown key it rejects,
 * followed by `hint`.
 */
export function closedObjectSchema<const Entries extends ObjectEntries>(
  entries: Entries,
  hint?: string,
): StrictObjectSchema<Entries, (issue: StrictObjectIssue) => string> {
  return strictObject(entries, (issue) => {
    return issue.expected === "never"
      ? `Unknown key ${issue.received}${hint === undefined ? "" : `: ${hint}`}`
      : issue.message;
  });
}
