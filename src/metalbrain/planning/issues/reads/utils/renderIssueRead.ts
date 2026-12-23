import { assemble } from "@auaust/toolkit/array";

import { renderIssueBody } from "#metalbrain/planning/issues/reads/utils/renderIssueBody.ts";
import { renderIssueComments } from "#metalbrain/planning/issues/reads/utils/renderIssueComments.ts";
import { renderIssueGist } from "#metalbrain/planning/issues/reads/utils/renderIssueGist.ts";
import { selectIssueSections } from "#metalbrain/planning/issues/reads/utils/selectIssueSections.ts";
import type { IssueRead } from "#metalbrain/planning/issues/reads/types";

/**
 * The named sections, else the gist and the body within `limit` characters, then
 * the comments when asked for.
 *
 * @throws {Error} When the issue lacks every named section, listing its sections.
 */
export function renderIssueRead(
  read: IssueRead,
  {
    sections,
    comments,
    limit,
  }: {
    readonly sections: readonly string[];
    readonly comments: boolean;
    readonly limit: number;
  },
): string {
  if (sections.length > 0) {
    return assemble(
      [selectIssueSections(read, sections)],
      comments && [renderIssueComments(read)],
    ).join("\n\n");
  }

  const gist = renderIssueGist(read);

  return assemble(
    [gist, renderIssueBody(read, Math.max(limit - gist.length, 0))],
    comments && [renderIssueComments(read)],
  ).join("\n\n");
}
