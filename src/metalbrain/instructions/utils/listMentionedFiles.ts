import { listCodeRanges } from "#foundation/markdown";
import type { File } from "#types";

const relativeFile = /^[\w.-]+(?:\/[\w.-]+)+\.\w+$/u;

/**
 * The relative file paths `text` names in code spans, deduplicated in
 * source order.
 */
export function listMentionedFiles(text: string): readonly File[] {
  const files = new Set<File>();

  for (const { kind, start, end } of listCodeRanges(text)) {
    if (kind !== "span") {
      continue;
    }

    const path = text
      .slice(start, end)
      .replaceAll(/^`+|`+$/gu, "")
      .trim();

    if (relativeFile.test(path)) {
      files.add(path);
    }
  }

  return [...files];
}
