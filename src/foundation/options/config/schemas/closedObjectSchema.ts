import {
  strictObject,
  type ObjectEntries,
  type StrictObjectIssue,
  type StrictObjectSchema,
} from "valibot";

function describeIssue(issue: StrictObjectIssue): string {
  return issue.expected === "never"
    ? `Unknown key ${issue.received}`
    : issue.message;
}

/**
 * Accepts an object of `entries` alone, naming each unknown key it rejects.
 */
export function closedObjectSchema<const Entries extends ObjectEntries>(
  entries: Entries,
): StrictObjectSchema<Entries, (issue: StrictObjectIssue) => string> {
  return strictObject(entries, describeIssue);
}
