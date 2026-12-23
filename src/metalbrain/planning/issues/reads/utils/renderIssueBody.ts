import { splitSections } from "#foundation/markdown";
import type { IssueRead } from "#metalbrain/planning/issues/reads/types";

/**
 * The body's preamble and `##` sections in order, each printed when it fits in
 * `limit` characters with those before it, then a line naming those left out.
 */
export function renderIssueBody(
  { issue, body }: IssueRead,
  limit: number,
): string {
  const printed: string[] = [];
  const skipped: string[] = [];

  let left = limit;

  for (const {
    name = "text before the first section",
    source,
  } of splitSections(body, 2)) {
    const text = source.trim();

    if (text === "") {
      continue;
    }

    if (text.length <= left) {
      printed.push(text);

      left -= text.length;
    } else {
      skipped.push(`${name} (${text.split("\n").length} lines)`);
    }
  }

  return [
    ...(printed.length === 0 && skipped.length === 0
      ? [`${issue.repository}#${issue.number} has an empty body`]
      : printed),
    ...(skipped.length === 0
      ? []
      : [
          `Not printed, to keep the output within the agents' output limit: ${skipped.join(", ")}; name the sections to print them.`,
        ]),
  ].join("\n\n");
}
