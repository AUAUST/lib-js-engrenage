import {
  findRegisteredRepository,
  parseRepository,
  type RegisteredRepository,
} from "#foundation/references";
import { requireCurrentRepository } from "#metalbrain/planning/issues/api";
import type { StemContext } from "#metalbrain/planning/issues/reads/types";

/**
 * The current or registered repository `reference` names, by its short or full
 * name; `short` is `undefined` for the current one.
 *
 * @throws {Error} When `reference` names neither, or the current repository is
 * unknown and `reference` is `undefined`.
 */
export function resolveStemRepository(
  reference: string | undefined,
  subject: string,
  {
    repository: current,
    registry,
    repositoryOption,
    unresolvedHint,
  }: StemContext,
): Omit<RegisteredRepository, "short"> & {
  readonly short: string | undefined;
} {
  const full = reference === undefined
    ? requireCurrentRepository(current, subject, {
        option: repositoryOption,
        hint: unresolvedHint,
      })
    : parseRepository(reference);

  if (current !== undefined && full?.toLowerCase() === current.toLowerCase()) {
    return { repository: current, short: undefined };
  }

  const found = findRegisteredRepository(
    registry,
    reference ?? "",
    unresolvedHint,
  );

  return found.repository.toLowerCase() === current?.toLowerCase()
    ? { repository: current, short: undefined }
    : found;
}
