import type { ParsedIssueBody } from "#metalbrain/planning/issues/contract/types";

export function hasSection(parsed: ParsedIssueBody, name: string) {
  return parsed.sections.some((section) => section.name === name);
}
