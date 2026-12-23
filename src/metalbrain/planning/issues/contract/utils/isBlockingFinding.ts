import type { IssueFinding } from "#metalbrain/planning/issues/contract/types";

export function isBlockingFinding({ severity }: IssueFinding) {
  return severity === undefined;
}
