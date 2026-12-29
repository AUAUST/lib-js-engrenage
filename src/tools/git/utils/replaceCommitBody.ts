import {
  assemble,
  filter,
  findIndex,
  flatMap,
  indexOf,
  join,
} from "@auaust/toolkit/array";
import { split, startsWith, trimEnd } from "@auaust/toolkit/string";

import { commitScissors } from "#tools/git/constants";

function isComment(line: string) {
  return startsWith(line, "#");
}

/**
 * Replaces the body of a commit message by `paragraphs`, empty ones left out,
 * keeping its subject, its comment lines and all from the scissors line on.
 */
export function replaceCommitBody(
  message: string,
  paragraphs: readonly (readonly string[])[],
): string {
  const all = split(message, "\n");

  const scissors = indexOf(all, commitScissors);

  const head = scissors === -1 ? all : all.slice(0, scissors);

  const subject = findIndex(head, (line) => {
    return !isComment(line) && trimEnd(line) !== "";
  });

  const comments = filter(head.slice(subject + 1), isComment);

  const rewritten = join(
    assemble(
      head.slice(0, subject + 1),
      flatMap(
        filter(paragraphs, (paragraph) => paragraph.length > 0),
        (paragraph) => {
          return ["", ...paragraph];
        },
      ),
      comments.length !== 0 && ["", ...comments],
    ),
    "\n",
  );

  return scissors === -1
    ? `${rewritten}\n`
    : `${rewritten}\n${join(all.slice(scissors), "\n")}`;
}
