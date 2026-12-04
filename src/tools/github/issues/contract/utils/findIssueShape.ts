import { issueContracts } from "#tools/github/issues/contract/constants.ts";
import { hasSection } from "#tools/github/issues/contract/utils/hasSection.ts";
import type { ContractMeaning } from "#tools/github/issues/contract/types/ContractMeaning.ts";
import type { IssueContract } from "#tools/github/issues/contract/types/IssueContract.ts";
import type { IssueShape } from "#tools/github/issues/contract/types/IssueShape.ts";
import type { ParsedIssueBody } from "#tools/github/issues/contract/types/ParsedIssueBody.ts";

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
