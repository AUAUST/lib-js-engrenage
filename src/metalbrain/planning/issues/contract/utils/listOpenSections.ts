import {
  planningSection,
  questionsSection,
} from "#metalbrain/planning/issues/contract/constants";
import { hasSection } from "#metalbrain/planning/issues/contract/utils/hasSection.ts";
import type { ParsedIssueBody } from "#metalbrain/planning/issues/contract/types";

export function listOpenSections(parsed: ParsedIssueBody): string[] {
  return [planningSection, questionsSection].filter((name) => {
    return hasSection(parsed, name);
  });
}
