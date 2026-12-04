import type { IssueFinding } from "#tools/github/issues/contract/types";

export function isBlockingFinding({ severity }: IssueFinding) {
  return severity === undefined;
}
