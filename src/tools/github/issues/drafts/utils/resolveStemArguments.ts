import { describeThrown } from "#foundation/thrown";
import { resolveStemArgument } from "#tools/github/issues/drafts/utils/resolveStemArgument.ts";
import type { DraftsContext } from "#tools/github/issues/drafts/types";

/**
 * The stem each of a command's arguments names, as `resolveStemArgument` reads
 * it, each named once, and one line per argument naming none.
 */
export function resolveStemArguments(
  values: readonly string[],
  context: Pick<DraftsContext, "repository" | "registry">,
): { readonly stems: readonly string[]; readonly lines: readonly string[] } {
  const stems = new Set<string>();
  const lines: string[] = [];

  for (const value of values) {
    try {
      stems.add(resolveStemArgument(value, context));
    } catch (error) {
      lines.push(`${value}: ${describeThrown(error)}`);
    }
  }

  return { stems: [...stems], lines };
}
