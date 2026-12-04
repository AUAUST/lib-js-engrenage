import { issueContracts } from "#tools/github/issues/contract/constants.ts";
import { findTypeMeaning } from "#tools/github/issues/contract/utils/findTypeMeaning.ts";
import type {
  ContractMeaning,
  ContractNames,
  IssueType,
} from "#tools/github/issues/contract/types";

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
