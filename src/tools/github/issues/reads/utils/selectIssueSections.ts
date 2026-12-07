import { assemble } from "@auaust/toolkit/array";

import { listIssueLogs } from "#tools/github/issues/reads/utils/listIssueLogs.ts";
import { listIssueSections } from "#tools/github/issues/reads/utils/listIssueSections.ts";
import type { IssueRead } from "#tools/github/issues/reads/types";

/**
 * The named sections' sources, in the order `names` gives, a planning log's
 * name giving the body section of that name if any, then the log's comment
 * under its file's path.
 *
 * @throws {Error} When the issue lacks one, listing its sections and logs.
 */
export function selectIssueSections(
  read: IssueRead,
  names: readonly string[],
): string {
  const sections = listIssueSections(read);

  const logs = listIssueLogs(read);

  return names
    .map((name) => {
      const section = sections.find((candidate) => candidate.name === name);

      const log = logs.find((candidate) => candidate.name === name);

      if (section === undefined && log === undefined) {
        throw new Error(
          `${read.issue.repository}#${read.issue.number} has no section \`${name}\`; its sections: ${
            sections
              .map((listed) => {
                return listed.name;
              })
              .join(", ") || "none"
          }; its logs: ${
            logs
              .map((listed) => {
                return listed.name;
              })
              .join(", ") || "none"
          }`,
        );
      }

      return assemble(
        section !== undefined && [section.source],
        log !== undefined && [`${log.comment.file}\n\n${log.comment.body}`],
      ).join("\n\n");
    })
    .join("\n\n");
}
