import { fetchIssue } from "#tools/github/issues/contract/operations/fetchIssue.ts";
import { findAncestors } from "#tools/github/issues/contract/operations/findAncestors.ts";
import { findMissingReferences } from "#tools/github/issues/contract/operations/findMissingReferences.ts";
import { listLocalCommits } from "#tools/github/issues/contract/operations/listLocalCommits.ts";
import { checkAncestorsReadiness } from "#tools/github/issues/contract/utils/checkAncestorsReadiness.ts";
import { checkIssueContract } from "#tools/github/issues/contract/utils/checkIssueContract.ts";
import { checkIssueReadiness } from "#tools/github/issues/contract/utils/checkIssueReadiness.ts";
import { checkIssueSpec } from "#tools/github/issues/contract/utils/checkIssueSpec.ts";
import { findContractMeaning } from "#tools/github/issues/contract/utils/findContractMeaning.ts";
import { listOwnReferences } from "#tools/github/issues/contract/utils/listOwnReferences.ts";
import { parseIssueBody } from "#tools/github/issues/contract/utils/parseIssueBody.ts";
import type {
  GithubIssue,
  IssueAccess,
  IssueAudience,
  IssueCheck,
  IssueCheckout,
  LocalCommits,
  RelatedIssue,
} from "#tools/github/issues/contract/types";

function relate(
  related: GithubIssue["subIssues"],
  commits: LocalCommits,
): readonly RelatedIssue[] {
  return related.map((issue) => {
    return {
      repository: issue.repository,
      number: issue.number,
      state: issue.state,
      closedBy: issue.state === "open" ? commits.closedBy(issue) : undefined,
    };
  });
}

export async function checkIssue(
  access: IssueAccess,
  number: number,
  audience: IssueAudience = "worker",
  {
    dispatch = false,
    checkouts = [],
  }: { dispatch?: boolean; checkouts?: readonly IssueCheckout[] } = {},
): Promise<IssueCheck> {
  const [issue, commits] = await Promise.all([
    fetchIssue(access, number),
    listLocalCommits(checkouts),
  ]);

  const parsed = parseIssueBody(issue.body);

  const { repository } = access;

  const report = {
    repository,
    subIssues: relate(issue.subIssues, commits),
    blockedBy: relate(issue.blockedBy, commits),
    towards: commits.towards({ repository, number }),
  };

  const { chain, findings } = await findAncestors(access, issue);

  const { contractNames } = access;

  const missingByAncestor = await Promise.all(
    chain.map((ancestor) => {
      return findMissingReferences(
        { ...access, repository: ancestor.repository },
        listOwnReferences(
          parseIssueBody(ancestor.body),
          ancestor.repository,
        ).filter((reference) => {
          return reference !== ancestor.number;
        }),
      );
    }),
  );

  const ancestorFindings = checkAncestorsReadiness(
    {
      chain,
      currentRepository: repository,
      contractNames,
      commits,
      missingReferences(ancestor) {
        return missingByAncestor[chain.indexOf(ancestor)] ?? [];
      },
    },
    audience,
  );

  // @debt `checkIssueReadiness` skips prerequisites, the header chain and missing references for a debugger outside dispatch; readiness could take the checks it runs apart from the audience.
  if (audience === "debugger" && !dispatch) {
    findings.push(
      ...checkIssueReadiness(
        {
          issue,
          repository,
          currentRepository: repository,
          contractNames,
          parsed,
          ancestors: [],
          missingReferences: [],
          commits,
        },
        audience,
      ),
      ...ancestorFindings,
    );

    return { findings, ...report };
  }

  const [topmost] = chain;

  const missingReferences = await findMissingReferences(
    access,
    listOwnReferences(parsed, repository).filter((reference) => {
      return reference !== number;
    }),
  );

  findings.push(
    ...(audience === "worker"
      ? checkIssueContract(
          issue.body,
          findContractMeaning(contractNames, issue.type),
          contractNames,
          { subIssues: issue.subIssues.length, complete: true },
        )
      : []),
    ...checkIssueReadiness(
      {
        issue,
        repository,
        currentRepository: repository,
        contractNames,
        parsed,
        ancestors: chain,
        missingReferences,
        commits,
        dispatch,
      },
      audience,
    ),
    ...checkIssueSpec(parsed, {
      plan: topmost?.type === contractNames.types.plan
        ? parseIssueBody(topmost.body)
        : undefined,
      trivial: (
        issue.fields[contractNames.fields.complexity] ===
        contractNames.options.trivial
      ),
      subIssues: issue.subIssues.length,
    }),
    ...ancestorFindings,
  );

  return { findings, ...report };
}
