import { listIssueSections } from "#tools/github/issues/reads/utils/listIssueSections";
import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead";

/**
 * The named sections' sources, in the order `names` gives.
 *
 * @throws {Error} When the issue lacks one, listing its sections.
 */
export function selectIssueSections(
  read: IssueRead,
  names: readonly string[],
): string {
  const sections = listIssueSections(read);

  return names
    .map((name) => {
      const section = sections.find((candidate) => candidate.name === name);

      if (section === undefined) {
        throw new Error(
          `${read.issue.repository}#${read.issue.number} has no section \`${name}\`; its sections: ${
            sections
              .map((listed) => {
                return listed.name;
              })
              .join(", ") || "none"
          }`,
        );
      }

      return section.source;
    })
    .join("\n\n");
}
