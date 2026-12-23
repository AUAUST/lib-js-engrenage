import { splitSections } from "#foundation/markdown";

const deepestHeading = 6;

function countRenderedWords(text: string): number {
  const trimmed = text.trim();

  return trimmed === "" ? 0 : trimmed.split(/\s+/u).length;
}

interface TextSection {
  readonly section: readonly string[];
  readonly words: number;
}

function split(
  text: string,
  section: readonly string[],
  depth: number,
): readonly TextSection[] {
  if (depth > deepestHeading) {
    return [{ section, words: countRenderedWords(text) }];
  }

  return splitSections(text, depth).flatMap(({ name, source }) => {
    return split(
      source,
      name === undefined ? section : [...section, name],
      depth + 1,
    );
  });
}

/**
 * The sections of a Markdown text holding words, each by the headings leading to
 * it with its words but its subsections', sections under the same headings summed.
 */
export function listTextSections(text: string): readonly TextSection[] {
  const sections = new Map<string, TextSection>();

  for (const { section, words } of split(text, [], 1)) {
    const key = JSON.stringify(section);

    if (words > 0) {
      sections.set(key, {
        section,
        words: words + (sections.get(key)?.words ?? 0),
      });
    }
  }

  return [...sections.values()];
}
