import { describeThrown } from "#foundation/thrown";
import { resolveReferenceStem } from "#metalbrain/planning/issues/drafts/utils/resolveReferenceStem.ts";
import type { StemContext } from "#metalbrain/planning/issues/reads";

/**
 * The stem each of a command's arguments names, as `resolveReferenceStem` reads
 * it, each named once, and one line per argument naming none.
 */
export function resolveStemArguments(
  values: readonly string[],
  context: StemContext,
): { readonly stems: readonly string[]; readonly lines: readonly string[] } {
  const stems = new Set<string>();
  const lines: string[] = [];

  for (const value of values) {
    try {
      stems.add(resolveReferenceStem(value, context));
    } catch (error) {
      lines.push(`${value}: ${describeThrown(error)}`);
    }
  }

  return { stems: [...stems], lines };
}
