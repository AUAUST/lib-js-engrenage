import { assemble } from "@auaust/toolkit/array";

import { listIssueLogs } from "#tools/github/issues/reads/utils/listIssueLogs.ts";
import { listIssueSections } from "#tools/github/issues/reads/utils/listIssueSections.ts";
import { renderIssueComments } from "#tools/github/issues/reads/utils/renderIssueComments.ts";
import { renderIssueGist } from "#tools/github/issues/reads/utils/renderIssueGist.ts";
import { selectIssueSections } from "#tools/github/issues/reads/utils/selectIssueSections.ts";
import type {
  IssueRead,
  IssueTreeEntry,
  IssueTreeRead,
} from "#tools/github/issues/reads/types";

function listReads(entry: IssueTreeEntry): readonly IssueRead[] {
  return entry.kind === "closed"
    ? []
    : [entry.read, ...entry.subIssues.flatMap(listReads)];
}

function listSectionNames(read: IssueRead): ReadonlySet<string> {
  return new Set(
    [...listIssueSections(read), ...listIssueLogs(read)].map(({ name }) => {
      return name;
    }),
  );
}

/**
 * One block per issue in tree order, under its path from the root: each
 * read issue's gist or named sections, then any asked comments; each closed
 * sub-issue as one line.
 *
 * @throws {Error} When no issue of the tree holds a named section.
 */
export function renderIssueTree(
  tree: IssueTreeRead,
  {
    sections,
    comments,
  }: { readonly sections: readonly string[]; readonly comments: boolean },
): string {
  const held = listReads(tree).map(listSectionNames);

  const missing = sections.filter((name) => {
    return !held.some((names) => names.has(name));
  });

  if (missing.length > 0) {
    throw new Error(
      `No issue in the tree of ${tree.reference} has a section ${missing
        .map((name) => {
          return `\`${name}\``;
        })
        .join(", ")}`,
    );
  }

  function renderBody(
    read: IssueRead,
    selected: readonly string[],
  ): readonly string[] {
    if (sections.length === 0) {
      return assemble(
        [renderIssueGist(read)],
        comments && [renderIssueComments(read)],
      );
    }

    if (selected.length === 0) {
      return comments ? [renderIssueComments(read)] : [];
    }

    return assemble(
      [selectIssueSections(read, selected)],
      comments && [renderIssueComments(read)],
    );
  }

  function renderEntry(
    entry: IssueTreeEntry,
    ancestors: readonly string[],
  ): readonly string[] {
    const path = [...ancestors, entry.reference];

    const heading = path.join(" › ");

    if (entry.kind === "closed") {
      return [`${heading} closed: ${entry.relation.title}`];
    }

    const names = listSectionNames(entry.read);

    const selected = sections.filter((name) => names.has(name));

    return [
      [heading, ...renderBody(entry.read, selected)].join("\n"),
      ...entry.subIssues.flatMap((sub) => {
        return renderEntry(sub, path);
      }),
    ];
  }

  return renderEntry(tree, []).join("\n\n");
}
