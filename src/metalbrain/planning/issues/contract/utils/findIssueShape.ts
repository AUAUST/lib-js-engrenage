import { issueContracts } from "#metalbrain/planning/issues/contract/constants";
import { hasSection } from "#metalbrain/planning/issues/contract/utils/hasSection.ts";
import type {
  ContractMeaning,
  IssueContract,
  IssueShape,
  ParsedIssueBody,
} from "#metalbrain/planning/issues/contract/types";

/**
 * Returns the first shape of an issue kind whose conditions the issue meets: the
 * shape deciding both its sections and the agent it goes to.
 */
export function findIssueShape(
  meaning: ContractMeaning,
  parsed: ParsedIssueBody,
  subIssues: number,
): IssueShape {
  const { shapes }: IssueContract = issueContracts[meaning];

  const shape = shapes.find(({ when }) => {
    return (
      (when?.subIssues === undefined || when.subIssues === subIssues > 0) &&
      (when?.section === undefined || hasSection(parsed, when.section))
    );
  });

  if (shape === undefined) {
    throw new Error(`The ${meaning} contract has no shape without conditions`);
  }

  return shape;
}
