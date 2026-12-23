import { issueContracts } from "#metalbrain/planning/issues/contract/constants";
import { findTypeMeaning } from "#metalbrain/planning/issues/contract/utils/findTypeMeaning.ts";
import type {
  ContractMeaning,
  ContractNames,
  IssueType,
} from "#metalbrain/planning/issues/contract/types";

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
