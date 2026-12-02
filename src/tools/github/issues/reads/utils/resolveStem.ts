import { resolveStemRepository } from "#tools/github/issues/reads/utils/resolveStemRepository";
import type { DraftReference } from "#tools/github/issues/reads/types/DraftReference";
import type { StemContext } from "#tools/github/issues/reads/types/StemContext";

export function resolveStem(
  reference: DraftReference,
  context: StemContext,
  hint?: string,
): { readonly repository: string; readonly stem: string } {
  const target = reference.kind === "issue"
    ? String(reference.number)
    : reference.stem;

  const repository = resolveStemRepository(
    reference.short,
    target,
    context,
    hint,
  );

  return {
    repository,
    stem: repository === context.repository
      ? target
      : `${reference.short}.${target}`,
  };
}
