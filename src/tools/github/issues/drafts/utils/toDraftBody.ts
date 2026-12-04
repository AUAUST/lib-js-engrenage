import { keys } from "@auaust/toolkit/object";

import {
  stripExternalWriteMarker,
  stripHeaderChain,
  type IssueContract,
} from "#tools/github/issues/contract/index.ts";
import { localizeReferences } from "#tools/github/issues/drafts/utils/localizeReferences.ts";
import { splitBodySections } from "#tools/github/issues/drafts/utils/splitBodySections.ts";
import type { DraftsContext } from "#tools/github/issues/drafts/types/DraftsContext.ts";

export function toDraftBody(
  body: string,
  source: string | undefined,
  context: Pick<DraftsContext, "repository" | "registry">,
  contract: IssueContract | undefined,
): string {
  const dropped = new Set([
    ...keys(contract?.generated ?? {}),
    ...(contract?.logs ?? []),
  ]);

  const kept = splitBodySections(body)
    .filter(({ name }) => {
      return name === undefined || !dropped.has(name);
    })
    .flatMap(({ lines }) => lines)
    .join("\n");

  const unmarked = stripExternalWriteMarker(kept.trim());

  const stripped = stripExternalWriteMarker(stripHeaderChain(unmarked)).trim();

  return localizeReferences(stripped, source, context);
}
