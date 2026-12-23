import { resolveReferenceStem } from "#metalbrain/planning/issues/drafts/utils/resolveReferenceStem.ts";
import type { DraftsContext } from "#metalbrain/planning/issues/drafts/types";

/**
 * The stem `resolveReferenceStem` gives `reference`; `undefined` when it names
 * no issue or draft of a known repository.
 */
export function findReferenceStem(
  reference: string,
  context: Pick<DraftsContext, "repository" | "registry">,
): string | undefined {
  try {
    return resolveReferenceStem(reference, context);
  } catch {
    return;
  }
}
