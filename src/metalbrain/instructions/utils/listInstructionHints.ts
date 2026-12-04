import { listProseLines } from "#foundation/markdown/index.ts";
import type { HintPattern } from "#metalbrain/instructions/types/HintPattern.ts";
import type { InstructionHint } from "#metalbrain/instructions/types/InstructionHint.ts";
import type { File } from "#types/File.ts";

const parenthesisPattern = /\(([^()]*)\)/g;

const listOrDefinitionPattern = /^(?:an?|the)\s|,|=|\b(?:and|or|i\.e\.|that is|meaning|namely)(?=\W|$)/i;

const referencePattern = /^(?:\p{Lu}[^,]*|[^,]*›[^,]*)$/u;

const wordPatterns: readonly (readonly [HintPattern, RegExp])[] = [
  ["example", /\b(?:e\.g\.|for example|for instance|such as)(?=\W|$)/gi],
  [
    "rationale",
    /\b(?:because|since|so that|in order to|to ensure|to avoid|this way|which means)\b/gi,
  ],
  [
    "hedge",
    /\b(?:usually|generally|typically|often|mostly|probably|possibly|perhaps|maybe|might|somewhat|fairly|quite|rather|arguably|ideally|normally|basically|essentially|try to|tend to|where possible|if possible|when appropriate|as appropriate|as needed)\b/gi,
  ],
];

function listLineHints(file: File, line: number, text: string) {
  const hints: (InstructionHint & { readonly index: number })[] = [];

  for (const match of text.matchAll(parenthesisPattern)) {
    const inner = match[1] ?? "";

    if (listOrDefinitionPattern.test(inner) && !referencePattern.test(inner)) {
      hints.push({
        file,
        line,
        index: match.index,
        pattern: "parenthetical",
        text: match[0],
      });
    }
  }

  for (const [pattern, regex] of wordPatterns) {
    for (const match of text.matchAll(regex)) {
      hints.push({
        file,
        line,
        index: match.index,
        pattern,
        text: match[0],
      });
    }
  }

  return hints
    .toSorted((a, b) => {
      return a.index - b.index;
    })
    .map(({ index: _, ...hint }): InstructionHint => {
      return hint;
    });
}

/**
 * Lists the hints in the prose of `content`, on `lines` only when given; a
 * comma-free parenthetical starting with a capital or holding `›` reads as
 * a section reference.
 */
export function listInstructionHints(
  file: File,
  content: string,
  lines?: ReadonlySet<number>,
): readonly InstructionHint[] {
  return listProseLines(content)
    .filter(({ line }) => {
      return lines?.has(line) ?? true;
    })
    .flatMap(({ line, text }) => {
      return listLineHints(file, line, text);
    });
}
