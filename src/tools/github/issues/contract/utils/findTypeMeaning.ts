import { keys } from "@auaust/toolkit/object";

import { typeMeanings } from "#tools/github/issues/contract/constants.ts";
import type { ContractNames } from "#tools/github/issues/contract/types/ContractNames.ts";
import type { IssueType } from "#tools/github/issues/contract/types/IssueType.ts";

export function findTypeMeaning(
  contractNames: ContractNames,
  name: string | undefined,
): IssueType | undefined {
  return name === undefined
    ? undefined
    : keys(typeMeanings).find((meaning) => {
        return contractNames.types[meaning] === name;
      });
}
