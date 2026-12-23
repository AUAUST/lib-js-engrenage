import { countWords } from "#foundation/markdown";
import { parseIssueBody } from "#metalbrain/planning/issues/contract/utils/parseIssueBody.ts";
import type { WordCapKind, WordCaps } from "#metalbrain/facts";
import type { WordCapFinding } from "#metalbrain/records";

const sectionKinds: Readonly<Partial<Record<string, WordCapKind>>> = {
  "Compass": "compass",
  "Context": "context",
  "Done when": "doneWhen",
};

/**
 * Measures against `wordCaps` the issue text `subject` names: a whole comment,
 * or each capped section of an issue body.
 */
export function measureIssueWrite(
  subject: string,
  kind: "body" | "comment",
  text: string,
  wordCaps: WordCaps,
): WordCapFinding[] {
  if (kind === "comment") {
    const words = countWords(text);

    return words > wordCaps.comment
      ? [
          {
            subject,
            kind: "comment",
            words,
            cap: wordCaps.comment,
          },
        ]
      : [];
  }

  return parseIssueBody(text).sections.flatMap(
    ({ name, content }): WordCapFinding | [] => {
      const capped = sectionKinds[name];

      if (capped === undefined) {
        return [];
      }

      const words = countWords(content);

      return words > wordCaps[capped]
        ? {
            subject: `${subject}, ${name}`,
            kind: capped,
            words,
            cap: wordCaps[capped],
          }
        : [];
    },
  );
}
