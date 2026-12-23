import type { ParsedIssueBody } from "#metalbrain/planning/issues/contract/types";

/**
 * The number of each issue of `repository` that `parsed`, the body of one of its
 * issues, references, each once.
 */
export function listOwnReferences(
  { references }: Pick<ParsedIssueBody, "references">,
  repository: string,
): readonly number[] {
  const own = repository.toLowerCase();

  return [
    ...new Set(
      references
        .filter((reference) => {
          return (reference.repository?.toLowerCase() ?? own) === own;
        })
        .map(({ number }) => number),
    ),
  ];
}
