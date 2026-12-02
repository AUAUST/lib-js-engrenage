import { renderIssueComments } from "#tools/github/issues/reads/utils/renderIssueComments";
import { renderIssueGist } from "#tools/github/issues/reads/utils/renderIssueGist";
import { selectIssueSections } from "#tools/github/issues/reads/utils/selectIssueSections";
import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead";

/**
 * The named sections, then the comments when asked for; the gist when neither is.
 *
 * @throws {Error} When the issue lacks a named section, listing its sections.
 */
export function renderIssueRead(
  read: IssueRead,
  {
    sections,
    comments,
  }: { readonly sections: readonly string[]; readonly comments: boolean },
): string {
  if (sections.length === 0 && !comments) {
    return renderIssueGist(read);
  }

  return [
    ...(sections.length === 0 ? [] : [selectIssueSections(read, sections)]),
    ...(comments ? [renderIssueComments(read)] : []),
  ].join("\n\n");
}
