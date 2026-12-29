import { join, last, map } from "@auaust/toolkit/array";
import {
  repeat,
  startsWith,
  split as toolkitSplit,
  trim,
  trimStart,
} from "@auaust/toolkit/string";

import { wrapParagraph } from "#tools/prettier/utils/wrapParagraph.ts";

interface Paragraph {
  prefix: string;
  words: string[];
}

const listItemPattern = /^(\s*(?:[-*+]|\d+[.)])\s+)(.*)$/;

const verbatimPattern = /^(?:\||#{1,6}(?:\s|$)|>)/;

const lineStartPattern = /^(?:[-*+]|\d+[.)]|#{1,6}|[|>].*|```.*)$/;

function isBlank(text: string): boolean {
  return trim(text) === "";
}

function getWords(text: string): string[] {
  const words: string[] = [];

  for (const word of toolkitSplit(text, /\s+/)) {
    if (word === "") {
      continue;
    }

    const previous = last(words);

    if (previous != null && lineStartPattern.test(word)) {
      words[words.length - 1] = `${previous} ${word}`;
    } else {
      words.push(word);
    }
  }

  return words;
}

function printParagraph({ prefix, words }: Paragraph, width: number): string[] {
  const continuation = repeat(" ", prefix.length);

  return map(wrapParagraph(words, width - prefix.length), (line, index) => {
    return `${index === 0 ? prefix : continuation}${line}`;
  });
}

// @debt list items, verbatim lines and paragraphs are told apart by line prefixes instead of a Markdown parser, so nested structures such as indented code blocks or lazy continuation lines are approximated
export function wrapDescription(
  description: string,
  width: number,
  head?: string,
): string {
  const lines: string[] = [];

  let paragraph: Paragraph | undefined;
  let fenced = false;
  let pendingHead = head;

  function flush(): void {
    if (paragraph == null) {
      return;
    }

    lines.push(...printParagraph(paragraph, width));
    paragraph = undefined;
  }

  for (const line of toolkitSplit(description, "\n")) {
    const content = trimStart(line);

    const isFence = startsWith(content, "```");

    if (fenced || isFence || isBlank(line) || verbatimPattern.test(content)) {
      flush();
      lines.push(line);

      fenced = fenced !== isFence;

      continue;
    }

    const listItem = listItemPattern.exec(line);

    if (listItem != null) {
      flush();

      paragraph = {
        prefix: listItem[1] ?? "",
        words: getWords(listItem[2] ?? ""),
      };

      continue;
    }

    if (paragraph != null) {
      paragraph = {
        ...paragraph,
        words: [...paragraph.words, ...getWords(line)],
      };
    } else if (content === line) {
      const [first = "", ...rest] = getWords(line);

      paragraph = {
        prefix: "",
        words: lines.length === 0 && pendingHead !== undefined
          ? [`${pendingHead} ${first}`, ...rest]
          : [first, ...rest],
      };

      pendingHead = undefined;
    } else {
      lines.push(line);
    }
  }

  flush();

  return join(
    pendingHead === undefined ? lines : [pendingHead, ...lines],
    "\n",
  );
}
