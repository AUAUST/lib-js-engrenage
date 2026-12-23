import { resolveStemRepository } from "#metalbrain/planning/issues/reads/utils/resolveStemRepository.ts";
import type { WorkReference } from "#foundation/references";
import type { StemContext } from "#metalbrain/planning/issues/reads/types";

export function resolveStem(
  reference: WorkReference,
  context: StemContext,
): { readonly repository: string; readonly stem: string } {
  const target = reference.kind === "issue"
    ? String(reference.number)
    : reference.stem;

  const {
    repository,
    short,
  } = resolveStemRepository(reference.repository, target, context);

  return {
    repository,
    stem: short === undefined ? target : `${short}.${target}`,
  };
}
