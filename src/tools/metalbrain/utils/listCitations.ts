import { listInlineCode } from "#foundation/markdown";
import { splitRecordSite } from "#metalbrain/records";

const pathShape = /^[.~/]|\//u;

const globCharacter = /[*?[\]{}]/u;

/**
 * The path each inline code span of the Markdown `text` cites, by the span's
 * content: a span holding a `/` or starting with `.`, `~` or `/`, and no glob
 * character, read without its line suffix.
 */
export function listCitations(text: string): ReadonlyMap<string, string> {
  const citations = new Map<string, string>();

  for (const span of listInlineCode(text)) {
    const { path } = splitRecordSite(span);

    if (pathShape.test(path) && !globCharacter.test(path)) {
      citations.set(span, path);
    }
  }

  return citations;
}
