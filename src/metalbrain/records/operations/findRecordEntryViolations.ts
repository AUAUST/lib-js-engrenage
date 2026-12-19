import { isArray, isString } from "@auaust/toolkit";

import { countWords } from "#foundation/markdown";
import { describeThrown } from "#foundation/thrown";
import { statementWordCap } from "#metalbrain/records/constants";
import { resolveRecordSite } from "#metalbrain/records/operations/resolveRecordSite.ts";
import { formatSchemaIssues } from "#metalbrain/records/utils/formatSchemaIssues.ts";
import { formatWordCapFinding } from "#metalbrain/records/utils/formatWordCapFinding.ts";
import { toRecordItems } from "#metalbrain/records/utils/toRecordItems.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { CitationPolicy } from "#metalbrain/records/ports";
import type { RecordKind, RecordWriteOptions } from "#metalbrain/records/types";
import type { parseRecordGroup } from "#metalbrain/records/utils/parseRecordGroup.ts";

type RecordEntry = Extract<
  ReturnType<typeof parseRecordGroup>,
  { kind: "parsed" }
>["entries"][number];

function listKeys(kind: RecordKind, type: string): string[] {
  return Object.keys(kind.fields).filter((key) => {
    return kind.fields[key]?.type === type;
  });
}

function countDetails(kind: RecordKind, { loose }: RecordEntry): number {
  let count = 0;

  for (const key of listKeys(kind, "detail")) {
    const value = loose[key];

    if (isString(value)) {
      count += 1;
    } else if (isArray(value)) {
      count += value.length;
    }
  }

  return count;
}

async function checkSite(
  filesystem: Filesystem,
  citations: Pick<CitationPolicy, "isLasting">,
  kind: RecordKind,
  subject: string,
  site: string,
): Promise<string[]> {
  let resolved: string;

  try {
    resolved = await resolveRecordSite(filesystem, citations, site);
  } catch (error) {
    return [
      `${subject}: ${describeThrown(error)}; rewrite the sites naming a moved file or directory with \`pnpm metalbrain ${kind.name} relocate <old> <new>\``,
    ];
  }

  return resolved === site
    ? []
    : [`${subject}: site \`${site}\`: write it as \`${resolved}\``];
}

/**
 * Each departure of one `kind` entry, named `subject`, from the kind's schema,
 * apart from an ID another entry holds: more detail items than the kind's limit,
 * a key the schema lacks, a value of the wrong form, a site not in canonical
 * form, a statement over `statementWordCap` words or more than `wordCap` words
 * in the other fields. Uncitable texts are left to the writes.
 */
export async function findRecordEntryViolations(
  filesystem: Filesystem,
  kind: RecordKind,
  subject: string,
  entry: RecordEntry,
  { wordCap, citations }: RecordWriteOptions,
): Promise<string[]> {
  const violations: string[] = [];

  const details = countDetails(kind, entry);

  if (details > kind.detailLimit) {
    const keys = listKeys(kind, "detail");

    const names = [keys.slice(0, -1).join(", "), keys.at(-1)]
      .filter(Boolean)
      .join(" and ");

    violations.push(
      `${subject}: ${details} ${names} items, over ${kind.detailLimit}`,
    );
  }

  if (!entry.valid) {
    return [...violations, ...formatSchemaIssues(subject, entry.issues)];
  }

  const output = entry.entry;

  for (const key of listKeys(kind, "sites")) {
    for (const site of toRecordItems(output[key])) {
      violations.push(
        ...(await checkSite(filesystem, citations, kind, subject, site)),
      );
    }
  }

  for (const key of listKeys(kind, "statements")) {
    for (const [index, statement] of toRecordItems(output[key]).entries()) {
      const words = countWords(statement);

      if (words > statementWordCap) {
        violations.push(
          `${subject}: ${key} item ${index + 1}: ${words} words, over the cap of ${statementWordCap} per item. Write each as ${kind.fields[key]?.description}; split several apart.`,
        );
      }
    }
  }

  const prose = Object.keys(kind.fields)
    .filter((key) => {
      const type = kind.fields[key]?.type;

      return type !== "sites" && type !== "statements";
    })
    .flatMap((key) => toRecordItems(output[key]));

  const words = countWords(prose.join("\n"));

  if (words > wordCap) {
    violations.push(
      formatWordCapFinding({
        subject,
        kind: kind.wordCap,
        words,
        cap: wordCap,
      }),
    );
  }

  return violations;
}
