import { assemble } from "@auaust/toolkit/array";

import {
  chainSeparator,
  partSeparator,
} from "#metalbrain/planning/issues/contract/constants";

export function renderHeader(
  chain: readonly string[],
  ...parts: readonly string[]
): string {
  return assemble(
    chain.length !== 0 && [chain.join(chainSeparator)],
    parts,
  ).join(partSeparator);
}
