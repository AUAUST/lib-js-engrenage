import {
  parseIssueBody,
  type ContractMeaning,
  type ContractNames,
  type IssueContract,
  type IssueFinding,
} from "#metalbrain/planning/issues/contract";
import { issueContracts } from "#metalbrain/planning/issues/contract/constants";
import { isExternalWrite } from "#metalbrain/planning/issues/drafts/utils/isExternalWrite.ts";

export function checkExternalDraft(
  body: string,
  meaning: ContractMeaning | undefined,
  {
    repository,
    current,
    created,
    contractNames,
  }: {
    repository: string;
    current: string | undefined;
    created: boolean;
    contractNames: ContractNames;
  },
): IssueFinding[] {
  if (meaning === undefined || !isExternalWrite(repository, current)) {
    return [];
  }

  if (meaning === "plan" && created) {
    return [
      {
        rule: "external-plan",
        message: `A new ${contractNames.types.plan} for ${repository} cannot be drafted from ${current}: planning belongs to the repository owning the work, so ${repository}'s agents plan it. Draft your need as a ${contractNames.types.task} or ${contractNames.types.problem} instead.`,
      },
    ];
  }

  const contract: IssueContract = issueContracts[meaning];

  const allowed = contract.externalSections;

  if (allowed === undefined) {
    return [];
  }

  const kept = new Intl.ListFormat("en", { type: "conjunction" }).format(
    allowed.map((name) => `**${name}**`),
  );

  return parseIssueBody(body)
    .sections.filter(({ name }) => {
      return contract.sections.includes(name) && !allowed.includes(name);
    })
    .map(({ name }) => {
      return {
        rule: "external-section",
        message: `**${name}** states a cause, mechanism or approach in ${repository}'s code, which ${repository}'s agents settle: a draft written from ${current} keeps only ${kept}, stating the symptoms you see and the outcome you need. Delete **${name}**.`,
      };
    });
}
