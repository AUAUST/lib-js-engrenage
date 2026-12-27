import type { TSESTree } from "@typescript-eslint/types";

import {
  assemble,
  filterMap,
  find,
  findIndex,
  join,
  last,
  map,
  sort,
} from "@auaust/toolkit/array";
import {
  repeat,
  startsWith,
  split as toolkitSplit,
  trim,
  trimStart,
} from "@auaust/toolkit/string";

import {
  findCommentLines,
  isJsdocComment,
  parseJsdoc,
  printJsdoc,
  type JsdocBlock,
  type JsdocTag,
} from "#foundation/jsdoc";
import { splitDocTag, type TagDeclaration } from "#project/docs";
import { wrapParagraph } from "#tools/prettier/utils/wrapParagraph.ts";
import type { LayoutConvention, LayoutEdit } from "#tools/prettier/types";

interface Paragraph {
  prefix: string;
  words: string[];
}

const prefixWidth = " * ".length;
const listItemPattern = /^(\s*(?:[-*+]|\d+[.)])\s+)(.*)$/;
const verbatimPattern = /^(?:\||#{1,6}(?:\s|$)|>)/;
const lineStartPattern = /^(?:[-*+]|\d+[.)]|#{1,6}|[|>].*|```.*)$/;

function isBlank(text: string): boolean {
  return trim(text) === "";
}

function getColumns(indent: string, tabWidth: number): number {
  return toolkitSplit(indent, "").reduce((columns, character) => {
    return columns + (character === "\t" ? tabWidth : 1);
  }, 0);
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
function wrapDescription(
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

    if (fenced || startsWith(content, "```")) {
      flush();
      lines.push(line);

      if (startsWith(content, "```")) {
        fenced = !fenced;
      }

      continue;
    }

    if (isBlank(line) || verbatimPattern.test(content)) {
      flush();
      lines.push(line);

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
      paragraph.words.push(...getWords(line));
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

function printTagBody(
  declaration: TagDeclaration,
  text: string,
  head: string,
  body: string,
  width: number,
): string {
  if (body === "") {
    return head;
  }

  if (declaration.body === "inline") {
    return `${head} ${body.replaceAll(/\s+/g, " ")}`;
  }

  if (declaration.body === "text") {
    return wrapDescription(body, width, head);
  }

  // @debt a code body's raw lines are recovered by slicing the tag text, which holds only while `splitDocTag` returns the body as the text's unmodified tail; it could return the body's offset instead
  const headText = text.slice(0, text.length - body.length);
  const lineBreak = headText.lastIndexOf("\n");

  return lineBreak === -1
    ? `${head} ${body}`
    : `${head}\n${text.slice(lineBreak + 1)}`;
}

function formatTag(
  tags: readonly TagDeclaration[],
  tag: JsdocTag,
  width: number,
): JsdocTag {
  const declaration = find(tags, ({ name }) => name === tag.name);

  if (declaration === undefined) {
    return tag;
  }

  const split = splitDocTag(declaration, tag.text);

  if (!split.ok) {
    return tag;
  }

  const name = `@${tag.name}`;

  const head = join(
    assemble(
      [name],
      split.type !== undefined && [`{${split.type}}`],
      split.subject !== undefined && [split.subject],
    ),
    " ",
  );

  const printed = printTagBody(
    declaration,
    tag.text,
    split.subject === undefined || split.body === "" ? head : `${head} -`,
    split.body,
    width,
  );

  return {
    ...tag,
    text: printed.slice(name.length).replace(/^ /, ""),
  };
}

function printBlock(block: JsdocBlock): string {
  const [tag, ...rest] = block.tags;

  return block.description === "" && tag?.text === "" && rest.length === 0
    ? `${block.indent}/** @${tag.name} */`
    : printJsdoc(block);
}

function getRank(tags: readonly TagDeclaration[], tag: JsdocTag): number {
  const index = findIndex(tags, ({ name }) => name === tag.name);

  return index === -1 ? tags.length : index;
}

const canonicalJsdoc: LayoutConvention = (
  program,
  text,
  { printWidth, tabWidth, tags },
) => {
  const comments: readonly TSESTree.Comment[] = program.comments ?? [];

  return filterMap(comments, (comment): LayoutEdit | undefined => {
    const [start, end] = comment.range;

    const lines = isJsdocComment(text.slice(start, end))
      ? findCommentLines(text, comment.range)
      : undefined;

    if (lines === undefined) {
      return;
    }

    const [lineStart] = lines;
    const source = text.slice(lineStart, end);
    const block = parseJsdoc(source, lineStart);
    const width = printWidth - getColumns(block.indent, tabWidth) - prefixWidth;

    const printed = printBlock({
      ...block,
      description: wrapDescription(block.description, width),
      tags: sort(
        map(block.tags, (tag) => formatTag(tags, tag, width)),
        (first, second) => getRank(tags, first) - getRank(tags, second),
      ),
    });

    if (printed === source) {
      return;
    }

    return {
      kind: "replace",
      start: lineStart,
      end,
      text: printed,
    };
  });
};

export default canonicalJsdoc;
