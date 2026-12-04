import { parseReference } from "#tools/github/issues/drafts/utils/parseReference.ts";
import { resolveStem } from "#tools/github/issues/reads/index.ts";
import type { DraftsContext } from "#tools/github/issues/drafts/types/DraftsContext.ts";

export function resolveIssueStem(
  reference: string,
  context: Pick<DraftsContext, "repository" | "registry">,
): string {
  const parsed = parseReference(reference);

  if (parsed === undefined) {
    throw new Error(`${reference} is not a reference`);
  }

  return resolveStem(parsed, context).stem;
}
