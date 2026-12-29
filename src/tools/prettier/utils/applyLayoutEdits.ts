import type { TSESTree } from "@typescript-eslint/types";

import { filter, filterMap, some, toSorted } from "@auaust/toolkit/array";
import { trim } from "@auaust/toolkit/string";

import { visitNodes } from "#tools/prettier/utils/visitNodes.ts";
import type { LayoutEdit } from "#tools/prettier/types";

interface Range {
  start: number;
  end: number;
}

interface Replacement extends Range {
  text: string;
}

// @debt the ignored node is the outermost one starting after the comment, an approximation of Prettier's own comment attachment
function findIgnoredRanges(program: TSESTree.Program): readonly Range[] {
  const comments = filter(program.comments ?? [], (comment) => {
    return trim(comment.value) === "prettier-ignore";
  });

  const ignored = new Map<TSESTree.Comment, TSESTree.Node>();

  visitNodes(program, (node) => {
    for (const comment of comments) {
      const current = ignored.get(comment);

      if (
        node.range[0] >= comment.range[1] &&
        (current === undefined ||
          node.range[0] < current.range[0] ||
          (node.range[0] === current.range[0] &&
            node.range[1] > current.range[1]))
      ) {
        ignored.set(comment, node);
      }
    }
  });

  return filterMap(comments, (comment) => {
    const node = ignored.get(comment);

    if (node !== undefined) {
      return {
        start: comment.range[0],
        end: node.range[1],
      };
    }
  });
}

function isContentCharacter(character: string): boolean {
  return trim(character) !== "";
}

function toReplacement(
  text: string,
  edit: LayoutEdit,
): Replacement | undefined {
  if (edit.kind === "replace") {
    return text.slice(edit.start, edit.end) === edit.text
      ? undefined
      : {
          start: edit.start,
          end: edit.end,
          text: edit.text,
        };
  }

  if (edit.kind === "line-break") {
    const start = edit.offset + 1;

    return text.charAt(start) === "\n"
      ? undefined
      : {
          start,
          end: start,
          text: "\n",
        };
  }

  const end = text.lastIndexOf("\n", edit.offset - 1) + 1;

  let content = end;

  while (content > 0 && !isContentCharacter(text.charAt(content - 1))) {
    content -= 1;
  }

  if (content === 0) {
    return;
  }

  const start = text.indexOf("\n", content) + 1;

  const padding = edit.present ? "\n" : "";

  return text.slice(start, end) === padding
    ? undefined
    : {
        start,
        end,
        text: padding,
      };
}

export function applyLayoutEdits(
  text: string,
  program: TSESTree.Program,
  edits: readonly LayoutEdit[],
): string {
  const ignoredRanges = findIgnoredRanges(program);

  const replacements = filterMap(edits, (edit) => {
    const offset = edit.kind === "replace" ? edit.start : edit.offset;

    const ignored = some(ignoredRanges, ({ start, end }) => {
      return offset >= start && offset < end;
    });

    return ignored ? undefined : toReplacement(text, edit);
  });

  const ordered = toSorted(replacements, (first, second) => {
    return second.start - first.start || second.end - first.end;
  });

  let result = text;
  let previous: Replacement | undefined;

  for (const replacement of ordered) {
    if (
      previous?.start !== replacement.start ||
      previous.end !== replacement.end
    ) {
      result = (
        result.slice(0, replacement.start) +
        replacement.text +
        result.slice(replacement.end)
      );
    }

    previous = replacement;
  }

  return result;
}
