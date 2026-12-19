import { newDraftPrefix } from "#foundation/references/constants";
import { isSlug } from "#foundation/references/utils/isSlug.ts";
import type { WorkReference } from "#foundation/references/types";

/**
 * Reads a draft file's stem: `<n>`, `<short>.<n>`, `new-<slug>` or
 * `<short>.new-<slug>`.
 */
export function parseStem(stem: string): WorkReference | undefined {
  const parts = stem.split(".");

  const [
    repository,
    target = "",
  ] = parts.length === 2 ? parts : [undefined, stem];

  if (repository !== undefined && !isSlug(repository)) {
    return;
  }

  if (/^[1-9]\d*$/.test(target)) {
    return {
      kind: "issue",
      repository,
      number: Number(target),
    };
  }

  return target.startsWith(newDraftPrefix) &&
    isSlug(target.slice(newDraftPrefix.length))
    ? {
        kind: "draft",
        repository,
        stem: target,
      }
    : undefined;
}
