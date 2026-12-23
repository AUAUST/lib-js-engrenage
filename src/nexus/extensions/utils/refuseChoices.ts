import { isNonEmptyArray } from "@auaust/toolkit/array";

/**
 * @throws {Error} `findings`, on what the stated choices get wrong, holds any.
 */
export function refuseChoices(findings: readonly string[]): void {
  if (isNonEmptyArray(findings)) {
    throw new Error(`Invalid extension choices:\n${findings.join("\n")}`);
  }
}
