import { findIndex, findLastIndex } from "@auaust/toolkit/array";
import { split, startsWith, trimEnd } from "@auaust/toolkit/string";

import { commitScissors } from "#tools/git/constants";
import type { CommitMessage } from "#tools/git/types";

// @debt comment lines are recognized by `#` only, while `core.commentChar` lets a repository pick another character
export function readCommitMessage(message: string): CommitMessage {
  const lines: string[] = [];

  for (const line of split(message, "\n")) {
    if (line === commitScissors) {
      break;
    }

    if (!startsWith(line, "#")) {
      lines.push(trimEnd(line));
    }
  }

  const start = findIndex(lines, (line) => line !== "");

  if (start === -1) {
    return { subject: "", body: [] };
  }

  const rest = lines.slice(start + 1);

  const first = findIndex(rest, (line) => line !== "");

  const last = findLastIndex(rest, (line) => line !== "");

  return {
    subject: lines[start],
    body: first === -1 ? [] : rest.slice(first, last + 1),
  };
}
