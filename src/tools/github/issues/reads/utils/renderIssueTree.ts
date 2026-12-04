import { listIssueLogs } from "#tools/github/issues/reads/utils/listIssueLogs.ts";
import { listIssueSections } from "#tools/github/issues/reads/utils/listIssueSections.ts";
import { renderIssueComments } from "#tools/github/issues/reads/utils/renderIssueComments.ts";
import { renderIssueRead } from "#tools/github/issues/reads/utils/renderIssueRead.ts";
import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead.ts";
import type { IssueTreeEntry } from "#tools/github/issues/reads/types/IssueTreeEntry.ts";
import type { IssueTreeRead } from "#tools/github/issues/reads/types/IssueTreeRead.ts";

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
 * One block per issue in tree order, under its path from the root: each read
 * issue as `renderIssueRead` prints the named sections it holds, each closed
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
    if (sections.length > 0 && selected.length === 0) {
      return comments ? [renderIssueComments(read)] : [];
    }

    return [renderIssueRead(read, { sections: selected, comments })];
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
