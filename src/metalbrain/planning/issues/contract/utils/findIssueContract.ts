import { issueContracts } from "#metalbrain/planning/issues/contract/constants";
import type {
  ContractMeaning,
  IssueContract,
} from "#metalbrain/planning/issues/contract/types";

export function findIssueContract(
  meaning: ContractMeaning | undefined,
): IssueContract | undefined {
  return meaning === undefined ? undefined : issueContracts[meaning];
}
