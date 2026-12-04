import { issueContracts } from "#tools/github/issues/contract/constants.ts";
import { findTypeMeaning } from "#tools/github/issues/contract/utils/findTypeMeaning.ts";
import type { ContractMeaning } from "#tools/github/issues/contract/types/ContractMeaning.ts";
import type { ContractNames } from "#tools/github/issues/contract/types/ContractNames.ts";
import type { IssueType } from "#tools/github/issues/contract/types/IssueType.ts";

function hasContract(meaning: IssueType): meaning is ContractMeaning {
  return meaning in issueContracts;
}

export function findContractMeaning(
  contractNames: ContractNames,
  name: string | undefined,
): ContractMeaning | undefined {
  const meaning = findTypeMeaning(contractNames, name);

  return meaning !== undefined && hasContract(meaning) ? meaning : undefined;
}
