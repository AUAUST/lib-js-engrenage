import {
  findRegisteredRepository,
  requireCurrentRepository,
} from "#tools/github/issues/api/index";
import type { StemContext } from "#tools/github/issues/reads/types/StemContext";

export function resolveStemRepository(
  short: string | undefined,
  subject: string,
  { repository, registry }: StemContext,
  hint?: string,
): string {
  return short === undefined
    ? requireCurrentRepository(repository, subject, hint)
    : findRegisteredRepository(registry, short, hint);
}
