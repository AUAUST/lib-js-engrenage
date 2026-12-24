import { resolveReferenceStem } from "#metalbrain/planning/issues/drafts/utils/resolveReferenceStem.ts";
import type { StemContext } from "#metalbrain/planning/issues/reads";

/**
 * The stem `resolveReferenceStem` gives `reference`; `undefined` when it names
 * no issue or draft of a known repository.
 */
export function findReferenceStem(
  reference: string,
  context: StemContext,
): string | undefined {
  try {
    return resolveReferenceStem(reference, context);
  } catch {
    return;
  }
}
