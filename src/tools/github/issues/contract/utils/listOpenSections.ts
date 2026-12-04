import {
  planningSection,
  questionsSection,
} from "#tools/github/issues/contract/constants.ts";
import { hasSection } from "#tools/github/issues/contract/utils/hasSection.ts";
import type { ParsedIssueBody } from "#tools/github/issues/contract/types/ParsedIssueBody.ts";

export function listOpenSections(parsed: ParsedIssueBody): string[] {
  return [planningSection, questionsSection].filter((name) => {
    return hasSection(parsed, name);
  });
}
