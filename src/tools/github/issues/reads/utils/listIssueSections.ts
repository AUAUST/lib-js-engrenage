import { splitSections } from "#foundation/markdown/index.ts";
import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead.ts";

/**
 * The body's named `##` sections, each with its source, trailing blank lines
 * dropped, and its first and last line numbers in the cached copy.
 */
export function listIssueSections({ body, bodyLine }: IssueRead): readonly {
  readonly name: string;
  readonly source: string;
  readonly start: number;
  readonly end: number;
}[] {
  return splitSections(body, 2).flatMap(({ name, start, source }) => {
    if (name === undefined) {
      return [];
    }

    const trimmed = source.trimEnd();

    const first = bodyLine + body.slice(0, start).split("\n").length - 1;

    return {
      name,
      source: trimmed,
      start: first,
      end: first + trimmed.split("\n").length - 1,
    };
  });
}
