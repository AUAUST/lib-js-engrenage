import { keys } from "@auaust/toolkit/object";

import { typeMeanings } from "#tools/github/issues/contract/constants.ts";
import type {
  ContractNames,
  IssueType,
} from "#tools/github/issues/contract/types";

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
