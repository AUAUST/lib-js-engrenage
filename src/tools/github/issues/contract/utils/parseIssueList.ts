import { listCodeRanges } from "#foundation/markdown/index";

const numberedPattern = /^\d+\.\s+(.*)$/;
const bulletPattern = /^[-*]\s+(.*)$/;
const nestedPattern = /^\s+(?:[-*]|\d+\.)\s/;

export function parseIssueList(content: string): {
  readonly numbered: boolean;
  readonly bulleted: boolean;
  readonly nested: boolean;
  readonly items: readonly string[];
} {
  const items: string[] = [];

  const blocks = listCodeRanges(content).filter(({ kind }) => {
    return kind === "block";
  });

  let numbered = true;
  let bulleted = true;
  let nested = false;
  let offset = 0;

  for (const line of content.split("\n")) {
    const lineStart = offset;

    offset += line.length + 1;

    const insideFence = blocks.some(({ start, end }) => {
      return lineStart + line.length > start && lineStart < end;
    });

    if (insideFence || line.trim() === "") {
      continue;
    }

    const number = numberedPattern.exec(line);
    const bullet = number === null ? bulletPattern.exec(line) : null;
    const item = number ?? bullet;

    if (item !== null) {
      items.push(item[1] ?? "");
      numbered &&= number !== null;
      bulleted &&= bullet !== null;
    } else if (/^\s/.test(line) && items.length > 0) {
      items.push(`${items.pop() ?? ""}\n${line.trim()}`);
      nested ||= nestedPattern.test(line);
    } else {
      numbered = false;
      bulleted = false;
    }
  }

  return {
    numbered: numbered && items.length > 0,
    bulleted: bulleted && items.length > 0,
    nested,
    items,
  };
}
