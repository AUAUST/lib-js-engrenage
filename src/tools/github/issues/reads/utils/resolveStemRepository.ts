import {
  findRegisteredRepository,
  requireCurrentRepository,
} from "#tools/github/issues/api/index.ts";
import type { StemContext } from "#tools/github/issues/reads/types/StemContext.ts";

export function resolveStemRepository(
  short: string | undefined,
  subject: string,
  { repository, registry, unresolvedHint }: StemContext,
): string {
  return short === undefined
    ? requireCurrentRepository(repository, subject, unresolvedHint)
    : findRegisteredRepository(registry, short, unresolvedHint);
}
