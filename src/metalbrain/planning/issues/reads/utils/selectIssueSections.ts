import { assemble } from "@auaust/toolkit/array";

import { listNamedSections } from "#foundation/markdown";
import { listIssueLogs } from "#metalbrain/planning/issues/reads/utils/listIssueLogs.ts";
import { listIssueSections } from "#metalbrain/planning/issues/reads/utils/listIssueSections.ts";
import type { IssueRead } from "#metalbrain/planning/issues/reads/types";

function listNames(named: readonly { readonly name: string }[]): string {
  return (
    named
      .map(({ name }) => {
        return name;
      })
      .join(", ") || "none"
  );
}

/**
 * The named sections' sources in order, a log's comment after its section, a
 * deeper heading when no section or log matches, then a line naming those missing.
 *
 * @throws {Error} When every name is missing.
 */
export function selectIssueSections(
  read: IssueRead,
  names: readonly string[],
): string {
  const sections = listIssueSections(read);

  const logs = listIssueLogs(read);

  const nested = listNamedSections(read.body);

  const missing: string[] = [];

  const found = names.flatMap((name) => {
    const section = sections.find((candidate) => candidate.name === name);

    const log = logs.find((candidate) => candidate.name === name);

    const deeper = section === undefined && log === undefined
      ? nested.find((candidate) => candidate.name === name)
      : undefined;

    const sources = assemble(
      section !== undefined && [section.source],
      deeper !== undefined && [
        read.body.slice(deeper.start, deeper.end).trimEnd(),
      ],
      log !== undefined && [`${log.comment.file}\n\n${log.comment.body}`],
    );

    if (sources.length === 0) {
      missing.push(name);
    }

    return sources;
  });

  if (missing.length === 0) {
    return found.join("\n\n");
  }

  const lack = `${read.issue.repository}#${read.issue.number} has no section ${missing
    .map((name) => {
      return `\`${name}\``;
    })
    .join(
      ", ",
    )}; its sections: ${listNames(sections)}; its logs: ${listNames(logs)}`;

  if (found.length === 0) {
    throw new Error(lack);
  }

  return [...found, lack].join("\n\n");
}
