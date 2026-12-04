import type { ImportEdge } from "#batiment/structure/types/ImportEdge.ts";
import type { Directory } from "#types/Directory.ts";

export function getTargetScope({
  resolved,
  target,
}: ImportEdge): Directory | undefined {
  return resolved?.kind === "scope" ? resolved.scope : target?.scope;
}
