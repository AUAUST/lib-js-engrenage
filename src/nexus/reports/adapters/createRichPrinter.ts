import { styleText } from "node:util";

import { isString } from "@auaust/toolkit";

import { readReportText } from "#nexus/reports/utils/readReportText";
import { renderEntry } from "#nexus/reports/utils/renderEntry";
import type { Printer } from "#nexus/reports/ports/Printer";
import type { EntryPainter } from "#nexus/reports/types/EntryPainter";
import type { ReportEntry } from "#nexus/reports/types/ReportEntry";
import type { ReportKind } from "#nexus/reports/types/ReportKind";
import type { ReportText } from "#nexus/reports/types/ReportText";
import type { SpanStyle } from "#nexus/reports/types/SpanStyle";

type TextFormat = Parameters<typeof styleText>[0];

const spanFormats = {
  success: "green",
  failure: "red",
  warning: "yellow",
  path: "cyan",
  identifier: "magenta",
  command: "blueBright",
  emphasis: "bold",
  muted: "dim",
} as const satisfies Record<SpanStyle, TextFormat>;

const badgeFormat = [
  "bold",
  "bgBlue",
  "whiteBright",
] as const satisfies TextFormat;

const tagFormat = [
  "bold",
  "bgGray",
  "whiteBright",
] as const satisfies TextFormat;

const margin = "  ";

const leads = {
  error: { glyph: "✖", format: "red" },
  warn: { glyph: "⚠", format: "yellow" },
} as const satisfies Partial<
  Record<
    ReportKind,
    {
      glyph: string;
      format: TextFormat;
    }
  >
>;

function isFailure(text: ReportText): boolean {
  return (
    !isString(text) &&
    text.some((span) => {
      return !isString(span) && span.style === "failure";
    })
  );
}

function createPainter(
  stream: NodeJS.WriteStream,
  dimmed: boolean,
): EntryPainter {
  function style(format: TextFormat, text: string): string {
    return text === "" ? text : styleText(format, text, { stream });
  }

  function text(reported: ReportText): string {
    if (dimmed) {
      return style("dim", readReportText(reported));
    }

    return isString(reported)
      ? reported
      : reported
          .map((span) => {
            return isString(span)
              ? span
              : style(spanFormats[span.style], span.text);
          })
          .join("");
  }

  function badge(format: TextFormat, plain: string): string {
    return dimmed ? style("dim", plain) : style(format, ` ${plain} `);
  }

  function heading(reported: ReportText): string {
    return badge(badgeFormat, readReportText(reported));
  }

  function tag(id: string): string {
    return badge(tagFormat, id);
  }

  function mark(line: string): string {
    return style("dim", line);
  }

  return {
    text,
    heading,
    group: heading,
    tag,
    mark,
    spaced: true,
  };
}

function leadLines(
  lines: readonly string[],
  lead: { glyph: string; format: TextFormat },
  stream: NodeJS.WriteStream,
): string[] {
  const [first = "", ...rest] = lines;

  return [
    `${styleText(lead.format, lead.glyph, { stream })} ${first}`,
    ...rest,
  ];
}

function decorate(
  entry: ReportEntry,
  kind: ReportKind,
  lines: readonly string[],
  stream: NodeJS.WriteStream,
): readonly string[] {
  if (entry.kind === "completion") {
    return leadLines(
      lines,
      isFailure(entry.text) ? leads.error : { glyph: "✔", format: "green" },
      stream,
    );
  }

  if (entry.kind === "line" && (kind === "error" || kind === "warn")) {
    return leadLines(lines, leads[kind], stream);
  }

  return lines;
}

/**
 * Creates a printer for a person: colored text inset and framed by blank lines,
 * titles as badges, debug dimmed; results and completion lines to stdout,
 * the rest to stderr.
 */
export function createRichPrinter(): Required<Printer> {
  let printed: "nothing" | "line" | "block" = "nothing";

  let last: NodeJS.WriteStream | undefined;

  /** @observing */
  function print(entry: ReportEntry, kind: ReportKind) {
    const stream = kind === "log" || kind === "complete"
      ? process.stdout
      : process.stderr;

    const painter = createPainter(stream, kind === "debug");

    const lines = decorate(entry, kind, renderEntry(entry, painter), stream);

    if (lines.length === 0) {
      return;
    }

    const block = entry.kind !== "line" && entry.kind !== "stack";

    const spaced = printed !== "line" || block;

    const inset = lines
      .join("\n")
      .split("\n")
      .map((line) => {
        return line === "" ? line : `${margin}${line}`;
      });

    stream.write(`${spaced ? "\n" : ""}${inset.join("\n")}\n`);

    printed = block ? "block" : "line";

    last = stream;
  }

  /** @observing */
  function finish() {
    last?.write("\n");

    printed = "nothing";

    last = undefined;
  }

  return {
    print,
    finish,
  };
}
