import { renderReference } from "#foundation/references";
import { checkIssueContract } from "#metalbrain/planning/issues/contract/utils/checkIssueContract.ts";
import { checkIssueReadiness } from "#metalbrain/planning/issues/contract/utils/checkIssueReadiness.ts";
import { findContractMeaning } from "#metalbrain/planning/issues/contract/utils/findContractMeaning.ts";
import { parseIssueBody } from "#metalbrain/planning/issues/contract/utils/parseIssueBody.ts";
import type {
  ContractNames,
  IssueAudience,
  IssueFinding,
  LocalCommits,
  LocatedIssue,
} from "#metalbrain/planning/issues/contract/types";

interface AncestorsContext {
  readonly chain: readonly LocatedIssue[];
  readonly currentRepository: string;
  readonly contractNames: ContractNames;
  readonly commits: LocalCommits;
  missingReferences(ancestor: LocatedIssue): readonly number[];
}

/**
 * Checks each ancestor from the nearest plan, open sections only on the
 * direct parent.
 */
export function checkAncestorsReadiness(
  {
    chain,
    currentRepository,
    contractNames,
    commits,
    missingReferences,
  }: AncestorsContext,
  audience: IssueAudience,
): IssueFinding[] {
  return chain.flatMap((ancestor, index) => {
    const findings = [
      // @debt A debugger's item skips its own contract but each ancestor's is still checked, so an old-format parent or a plan without **Done when** refuses a debugger the leniency its leaf gets.
      ...checkIssueContract(
        ancestor.body,
        findContractMeaning(contractNames, ancestor.type),
        contractNames,
        { subIssues: ancestor.subIssues.length, complete: true },
      ),
      ...checkIssueReadiness(
        {
          issue: ancestor,
          repository: ancestor.repository,
          currentRepository,
          contractNames,
          parsed: parseIssueBody(ancestor.body),
          ancestors: chain.slice(0, index),
          missingReferences: missingReferences(ancestor),
          commits,
          dispatch: true,
          ancestor: true,
          aboveParent: index < chain.length - 1,
        },
        audience,
      ),
    ];

    return findings.map((finding) => {
      return {
        ...finding,
        message: `Ancestor ${renderReference(ancestor, currentRepository)}: ${finding.message}`,
      };
    });
  });
}
