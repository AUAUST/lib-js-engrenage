import { CommandUsageError, getRunContext } from "@auaust/extendo";
import { lineEntry, type ReportContent } from "@auaust/extendo/reports";
import { isNumber, isString } from "@auaust/toolkit";
import { assemble } from "@auaust/toolkit/array";

import { quoteShellWord } from "#foundation/shell";
import { findNamedRecordKind, formatRecordTree } from "#metalbrain/kinds";
import { recordKinds } from "#metalbrain/kinds/constants";
import {
  searchRecords,
  type RecordPeriod,
  type RecordQuery,
} from "#metalbrain/records";
import type { CommandHost } from "#metalbrain/commands";
import type { Filesystem } from "#metalbrain/files";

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
  return assemble(
    ["pnpm metalbrain"],
    kindName !== undefined && [kindName],
    ["search"],
    words.map(quoteShellWord),
    isString(text) && ["--text", quoteShellWord(text)],
    since !== undefined && ["--since", since.toISOString()],
    until !== undefined && ["--until", until.toISOString()],
    ["--limit", String(limit), "--offset", String(offset)],
  ).join(" ");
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

  return assemble(
    relaxed && [
      lineEntry("No entry matches every term; entries matching any of them:"),
    ],
    [formatRecordTree(page)],
    end < entries.length && [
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
    ],
  );
}

export default async function (
  host: CommandHost,
  words: readonly string[],
  options: Readonly<Record<string, unknown>>,
  kindName: string | undefined,
  period: RecordPeriod,
): Promise<void> {
  const { reporter } = getRunContext();

  const project = await host.loadProject();

  const reports = await search(
    project.filesystem,
    words,
    options,
    kindName,
    period,
  );

  for (const report of reports) {
    reporter.log(report);
  }
}
