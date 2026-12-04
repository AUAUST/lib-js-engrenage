import type { ImportEdge } from "#batiment/structure/types";
import type { Directory } from "#types";

export function getTargetScope({
  resolved,
  target,
}: ImportEdge): Directory | undefined {
  return resolved?.kind === "scope" ? resolved.scope : target?.scope;
}
