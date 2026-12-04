import { resolveStemRepository } from "#tools/github/issues/reads/utils/resolveStemRepository.ts";
import type { DraftReference } from "#tools/github/issues/reads/types/DraftReference.ts";
import type { StemContext } from "#tools/github/issues/reads/types/StemContext.ts";

export function resolveStem(
  reference: DraftReference,
  context: StemContext,
): { readonly repository: string; readonly stem: string } {
  const target = reference.kind === "issue"
    ? String(reference.number)
    : reference.stem;

  const repository = resolveStemRepository(reference.short, target, context);

  return {
    repository,
    stem: repository === context.repository
      ? target
      : `${reference.short}.${target}`,
  };
}
