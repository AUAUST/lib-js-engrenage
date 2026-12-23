import { keys } from "@auaust/toolkit/object";

import { typeMeanings } from "#metalbrain/planning/issues/contract/constants";
import type {
  ContractNames,
  IssueType,
} from "#metalbrain/planning/issues/contract/types";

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
