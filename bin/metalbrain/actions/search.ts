import { isNumber, isString } from "@auaust/toolkit";

import { quoteShellWord } from "#foundation/shell";
import { findNamedRecordKind, formatRecordTree } from "#metalbrain/kinds";
import { recordKinds } from "#metalbrain/kinds/constants";
import {
  searchRecords,
  type RecordPeriod,
  type RecordQuery,
} from "#metalbrain/records";
import {
  CommandUsageError,
  getRunContext,
  lineEntry,
  type ReportContent,
} from "#nexus/cli";
import { loadRunConfig } from "#tools/nexus";
import type { Filesystem } from "#foundation/filesystem";

function readQuery(words: readonly string[], text: unknown): RecordQuery {
  if (isString(text) === words.length > 0) {
    throw new CommandUsageError(
      "Pass either query arguments or `--text <raw>`, not both nor neither",
    );
  }

  return isString(text)
    ? { kind: "text", text }
    : { kind: "syntax", query: words.join(" ") };
}

function formatRerun({
  kindName,
  words,
  text,
  period: { since, until },
  limit,
  offset,
}: {
  kindName: string | undefined;
  words: readonly string[];
  text: unknown;
  period: RecordPeriod;
  limit: number;
  offset: number;
}) {
  return [
    "pnpm metalbrain",
    ...(kindName === undefined ? [] : [kindName]),
    "search",
    ...words.map(quoteShellWord),
    ...(isString(text) ? ["--text", quoteShellWord(text)] : []),
    ...(since === undefined ? [] : ["--since", since.toISOString()]),
    ...(until === undefined ? [] : ["--until", until.toISOString()]),
    "--limit",
    String(limit),
    "--offset",
    String(offset),
  ].join(" ");
}

async function search(
  filesystem: Filesystem,
  words: readonly string[],
  options: Readonly<Record<string, unknown>>,
  kindName: string | undefined,
  period: RecordPeriod,
): Promise<ReportContent[]> {
  const { text, limit, offset } = options;

  if (!isNumber(limit) || !isNumber(offset)) {
    throw new TypeError(
      "The search options lack their `--limit` and `--offset` defaults",
    );
  }

  const query = readQuery(words, text);

  const kinds = kindName === undefined
    ? recordKinds.filter(({ search }) => search !== undefined)
    : [findNamedRecordKind(kindName)];

  const {
    relaxed,
    entries,
  } = await searchRecords(filesystem, kinds, query, period);

  const end = offset + limit;

  const page = entries.slice(offset, end).map(({ document }) => {
    return document;
  });

  return [
    ...(relaxed
      ? [
          lineEntry(
            "No entry matches every term; entries matching any of them:",
          ),
        ]
      : []),
    formatRecordTree(page),
    ...(end < entries.length
      ? [
          lineEntry(
            `${entries.length - end} more: ${formatRerun({
              kindName,
              words,
              text,
              period,
              limit,
              offset: end,
            })}`,
          ),
        ]
      : []),
  ];
}

export default async function (
  words: readonly string[],
  options: Readonly<Record<string, unknown>>,
  kindName: string | undefined,
  period: RecordPeriod,
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const reports = await search(
    config.context.filesystem,
    words,
    options,
    kindName,
    period,
  );

  for (const report of reports) {
    reporter.log(report);
  }
}
