import { parseCommitReferenceLine } from "#tools/git/utils/parseCommitReferenceLine.ts";
import { renderCommitReference } from "#tools/git/utils/renderCommitReference.ts";

export function isCanonicalReferenceLine(line: string): boolean {
  const [reference, ...others] = parseCommitReferenceLine(line) ?? [];

  return (
    reference !== undefined &&
    others.length === 0 &&
    renderCommitReference(reference) === line
  );
}
