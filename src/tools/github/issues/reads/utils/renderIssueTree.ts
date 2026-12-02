import { listIssueLogs } from "#tools/github/issues/reads/utils/listIssueLogs";
import { listIssueSections } from "#tools/github/issues/reads/utils/listIssueSections";
import { renderIssueRead } from "#tools/github/issues/reads/utils/renderIssueRead";
import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead";
import type { IssueTreeEntry } from "#tools/github/issues/reads/types/IssueTreeEntry";
import type { IssueTreeRead } from "#tools/github/issues/reads/types/IssueTreeRead";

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
 * issue with the named sections it holds, each closed sub-issue as one line.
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

    const block = sections.length > 0 && selected.length === 0 && !comments
      ? heading
      : `${heading}\n${renderIssueRead(entry.read, { sections: selected, comments })}`;

    return [block, ...entry.subIssues.flatMap((sub) => renderEntry(sub, path))];
  }

  return renderEntry(tree, []).join("\n\n");
}
