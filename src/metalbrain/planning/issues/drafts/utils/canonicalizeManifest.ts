import { isMap, isScalar, isSeq, type Document } from "yaml";

import { parseWorkReference, toDraftReference } from "#foundation/references";
import { toLocalReference } from "#metalbrain/planning/issues/drafts/utils/toLocalReference.ts";
import { resolveStem } from "#metalbrain/planning/issues/reads";
import type { DraftsContext } from "#metalbrain/planning/issues/drafts/types";

/**
 * Rewrites each reference under `subIssues` and `blockedBy` of a draft of
 * `repository` in its canonical form, so manifests compare and rewrite by it.
 *
 * @throws {Error} When one names an unknown repository.
 */
export function canonicalizeManifest(
  manifest: Document,
  repository: string,
  context: DraftsContext,
): void {
  for (const key of ["subIssues", "blockedBy"]) {
    const list = manifest.get(key, true);

    for (const item of isSeq(list) ? list.items : []) {
      const node: unknown = isMap(item) ? item.get("ref", true) : item;

      const parsed = isScalar(node)
        ? parseWorkReference(String(node.value))
        : undefined;

      if (!isScalar(node) || parsed === undefined) {
        continue;
      }

      const resolved = resolveStem(parsed, context);

      node.value = parsed.kind === "draft"
        ? toDraftReference(resolved.stem)
        : toLocalReference(
            {
              repository: resolved.repository,
              number: parsed.number,
            },
            repository,
            context,
          );
    }
  }
}
