import type { IssueFinding } from "#tools/github/issues/contract/types/IssueFinding.ts";

export function isBlockingFinding({ severity }: IssueFinding) {
  return severity === undefined;
}
