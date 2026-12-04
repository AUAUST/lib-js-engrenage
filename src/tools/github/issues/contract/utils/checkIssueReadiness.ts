import { keys } from "@auaust/toolkit/object";

import {
  chainSeparator,
  debuggerBlockingOptions,
  issueContracts,
  planningSection,
} from "#tools/github/issues/contract/constants.ts";
import { checkBlockersField } from "#tools/github/issues/contract/utils/checkBlockersField.ts";
import { checkIssueAudience } from "#tools/github/issues/contract/utils/checkIssueAudience.ts";
import { findContractMeaning } from "#tools/github/issues/contract/utils/findContractMeaning.ts";
import { findIssueShape } from "#tools/github/issues/contract/utils/findIssueShape.ts";
import { findTypeMeaning } from "#tools/github/issues/contract/utils/findTypeMeaning.ts";
import { isSameIssue } from "#tools/github/issues/contract/utils/isSameIssue.ts";
import { listOpenSections } from "#tools/github/issues/contract/utils/listOpenSections.ts";
import { renderReference } from "#tools/github/issues/contract/utils/renderReference.ts";
import type { ContractNames } from "#tools/github/issues/contract/types/ContractNames.ts";
import type { GithubIssue } from "#tools/github/issues/contract/types/GithubIssue.ts";
import type { IssueAudience } from "#tools/github/issues/contract/types/IssueAudience.ts";
import type { IssueFinding } from "#tools/github/issues/contract/types/IssueFinding.ts";
import type { IssueLocation } from "#tools/github/issues/contract/types/IssueLocation.ts";
import type { LocalCommits } from "#tools/github/issues/contract/types/LocalCommits.ts";
import type { ParsedIssueBody } from "#tools/github/issues/contract/types/ParsedIssueBody.ts";

interface ReadinessContext {
  readonly issue: GithubIssue;
  readonly repository: string;
  readonly currentRepository: string;
  readonly contractNames: ContractNames;
  readonly parsed: ParsedIssueBody;
  readonly ancestors: readonly IssueLocation[];
  readonly missingReferences: readonly number[];
  readonly commits: LocalCommits;
  readonly dispatch?: boolean;
  readonly ancestor?: boolean;
  readonly aboveParent?: boolean;
}

function formatChain(chain: readonly IssueLocation[], repository: string) {
  return chain.length === 0
    ? "none"
    : chain
        .map((location) => renderReference(location, repository))
        .join(chainSeparator);
}

function isSameChain(
  left: readonly IssueLocation[],
  right: readonly IssueLocation[],
) {
  return (
    left.length === right.length &&
    left.every((location, index) => {
      const other = right[index];

      return other !== undefined && isSameIssue(location, other);
    })
  );
}

function resolveWritten(
  written: readonly {
    readonly repository: string | undefined;
    readonly number: number;
  }[],
  repository: string,
): readonly IssueLocation[] {
  return written.map(({ repository: owner, number }) => {
    return { repository: owner ?? repository, number };
  });
}

export function checkIssueReadiness(
  {
    issue,
    repository,
    currentRepository,
    contractNames,
    parsed,
    ancestors,
    missingReferences,
    commits,
    dispatch = false,
    ancestor = false,
    aboveParent = false,
  }: ReadinessContext,
  audience: IssueAudience,
): IssueFinding[] {
  const findings: IssueFinding[] = [];

  const self = renderReference(
    { repository, number: issue.number },
    currentRepository,
  );

  const closedBy = commits.closedBy({ repository, number: issue.number });

  if (issue.state !== "open") {
    findings.push({ rule: "state", message: `${self} is closed.` });
  } else if (closedBy !== undefined) {
    findings.push({
      rule: "state",
      message: `${self} is closed by unpushed commit ${closedBy.hash}.`,
    });
  }

  const { types, fields, options } = contractNames;
  const type = findTypeMeaning(contractNames, issue.type);
  const contractMeaning = findContractMeaning(contractNames, issue.type);
  const blockersField = fields.blockers;
  const questionsOption = options.questions;

  const contract = contractMeaning === undefined
    ? undefined
    : issueContracts[contractMeaning];

  if (audience === "debugger" && !ancestor) {
    if (type !== "problem") {
      findings.push({
        rule: "type",
        message: `${self} is ${issue.type === undefined ? "untyped" : `a ${issue.type}`}: a debugger takes a ${types.problem}.`,
      });
    }
  } else if (contract === undefined) {
    findings.push({
      rule: "type",
      message: `${self} is ${issue.type === undefined ? "untyped" : `a ${issue.type}`}: expected a ${keys(
        issueContracts,
      )
        .map((meaning) => types[meaning])
        .join(", ")}.`,
    });
  }

  if (!ancestor) {
    findings.push(
      ...checkIssueAudience(
        contractMeaning,
        parsed,
        issue.subIssues.length,
        audience,
        contractNames,
      ),
    );
  }

  if (dispatch && !ancestor) {
    if (audience === "worker" && type !== "task" && type !== "problem") {
      findings.push({
        rule: "dispatch-type",
        message: `${self} is a ${issue.type}: a worker takes a ${types.task} or ${types.problem} leaf.`,
      });
    }

    const shape = contractMeaning === undefined
      ? undefined
      : findIssueShape(contractMeaning, parsed, issue.subIssues.length);

    if (shape?.audience === "orchestrator") {
      findings.push({
        rule: "no-agent",
        message: `${self} holds **Housekeeping**, which no agent takes: apply it yourself once its sub-issues are closed.`,
      });
    } else if (shape?.audience === "verification") {
      findings.push({
        rule: "no-agent",
        message: `${self} closes once its sub-issues are closed and its **Done when** holds, which no agent takes: verify it yourself.`,
      });
    }

    for (const sub of issue.subIssues) {
      if (sub.state === "open" && commits.closedBy(sub) === undefined) {
        findings.push({
          rule: "sub-issues",
          message: `${self} has open sub-issue ${renderReference(sub, currentRepository)}: finish it first.`,
        });
      }
    }
  }

  const openSections = aboveParent ? [] : listOpenSections(parsed);

  for (const name of openSections) {
    if (name === planningSection || audience === "worker") {
      findings.push({
        rule: "open-section",
        message: `**${name}** is open: the planner or the user settles it first.`,
      });
    }
  }

  if ((audience === "worker" || dispatch) && !aboveParent) {
    findings.push(
      ...checkBlockersField(openSections, issue.blockers, contractNames),
    );
  }

  for (const option of issue.blockers) {
    if (aboveParent && option === questionsOption) {
      continue;
    }

    if (
      (audience === "worker" && option !== questionsOption) ||
      (audience === "debugger" &&
        debuggerBlockingOptions.some((blocking) => {
          return options[blocking] === option;
        }))
    ) {
      findings.push({
        rule: "blockers",
        message: `${blockersField} has \`${option}\`: clear it first.`,
      });
    }
  }

  if (audience === "worker" || dispatch) {
    for (const blocker of issue.blockedBy) {
      if (blocker.state === "open" && commits.closedBy(blocker) === undefined) {
        findings.push({
          rule: "blocked-by",
          message: `Blocked by the open ${renderReference(blocker, currentRepository)}: settle it first.`,
        });
      }
    }

    if (contract?.hasHeader === true) {
      const actual = resolveWritten(parsed.header?.ancestors ?? [], repository);

      if (!isSameChain(actual, ancestors)) {
        findings.push({
          rule: "header-chain",
          message: `The header line names ${formatChain(actual, repository)} but the ancestors from the nearest plan are ${formatChain(ancestors, repository)}: rewrite it.`,
        });
      }
    }

    if (type === "plan") {
      const listed = resolveWritten(parsed.roadmap, repository);

      if (!isSameChain(listed, issue.subIssues)) {
        findings.push({
          rule: "roadmap-order",
          message: `**Roadmap** references ${formatChain(listed, repository)} but the sub-issues are ${formatChain(issue.subIssues, repository)}: reorder it.`,
        });
      }
    }

    for (const number of missingReferences) {
      findings.push({
        rule: "missing-reference",
        message: `${renderReference({ repository, number }, currentRepository)} does not exist: fix the reference.`,
      });
    }
  }

  return findings;
}
