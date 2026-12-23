import { parseIssueList } from "#metalbrain/planning/issues/contract/utils/parseIssueList.ts";
import type { ParsedIssueBody } from "#metalbrain/planning/issues/contract/types";

const providesPattern = /^([^:\n]+?):\s*\S/;

export function parseProvides(parsed: ParsedIssueBody): readonly {
  readonly line: string;
  readonly heading: string | undefined;
}[] {
  const section = parsed.sections.find(({ name }) => name === "Provides");

  const items = section === undefined
    ? []
    : parseIssueList(section.content).items;

  return items.map((item) => {
    const [line = ""] = item.split("\n");

    return { line, heading: providesPattern.exec(line)?.[1]?.trim() };
  });
}
