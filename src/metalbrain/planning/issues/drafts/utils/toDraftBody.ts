import { assemble } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import {
  stripExternalWriteMarker,
  stripHeaderChain,
  type IssueContract,
} from "#metalbrain/planning/issues/contract";
import { localizeReferences } from "#metalbrain/planning/issues/drafts/utils/localizeReferences.ts";
import { splitBodySections } from "#metalbrain/planning/issues/drafts/utils/splitBodySections.ts";
import type { DraftsContext } from "#metalbrain/planning/issues/drafts/types";

export function toDraftBody(
  body: string,
  source: string | undefined,
  context: Pick<DraftsContext, "repository" | "registry">,
  contract: IssueContract | undefined,
): string {
  const dropped = new Set(
    assemble(keys(contract?.generated ?? {}), contract?.logs),
  );

  const kept = splitBodySections(body)
    .filter(({ name }) => {
      return name === undefined || !dropped.has(name);
    })
    .flatMap(({ lines }) => lines)
    .join("\n");

  const unmarked = stripExternalWriteMarker(kept.trim());

  const stripped = stripHeaderChain(unmarked);

  return localizeReferences(stripped, source, context);
}
