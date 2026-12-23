import { entries, record } from "@auaust/toolkit/object";

import {
  findContractMeaning,
  isSameIssue,
  parseIssueBody,
  type FetchedIssue,
  type IssueContract,
  type RoadmapEntry,
} from "#metalbrain/planning/issues/contract";
import {
  closeReasonParameters,
  issueContracts,
} from "#metalbrain/planning/issues/contract/constants";
import { localizeReferences } from "#metalbrain/planning/issues/drafts/utils/localizeReferences.ts";
import { toLocalReference } from "#metalbrain/planning/issues/drafts/utils/toLocalReference.ts";
import type {
  DraftsContext,
  ManifestTarget,
} from "#metalbrain/planning/issues/drafts/types";

function readState({ state, stateReason }: FetchedIssue) {
  if (state === "open") {
    return "open";
  }

  const [name = "completed"] = entries(closeReasonParameters)
    .filter(([, parameter]) => parameter === stateReason)
    .map(([state]) => state);

  return name;
}

function listSubIssues(
  issue: FetchedIssue,
  contract: IssueContract | undefined,
  repository: string,
  context: DraftsContext,
) {
  const roadmap = parseIssueBody(issue.body).roadmap;

  return issue.subIssues.map((child): RoadmapEntry | string => {
    const reference = toLocalReference(child, repository, context);

    if (contract?.subIssues !== "roadmap") {
      return reference;
    }

    const line = roadmap.find((entry) => {
      return isSameIssue(
        {
          repository: entry.repository ?? repository,
          number: entry.number,
        },
        child,
      );
    });

    return {
      ref: reference,
      gist: localizeReferences(line?.gist ?? "", repository, context),
      sections: line?.sections ?? [],
    };
  });
}

export function readIssueManifest(
  issue: FetchedIssue,
  target: ManifestTarget,
  context: DraftsContext,
): Readonly<Record<string, unknown>> {
  const fields = (
    target.types.find(({ name }) => {
      return name === issue.type;
    })?.fields ?? []
  );

  const { contractNames } = context;

  const meaning = findContractMeaning(contractNames, issue.type);

  const contract:
    | IssueContract
    | undefined = meaning === undefined ? undefined : issueContracts[meaning];

  return {
    title: localizeReferences(issue.title, target.repository, context),
    type: issue.type ?? null,
    labels: issue.labels,
    ...record(
      fields.map(({ name, dataType }) => {
        return [
          name,
          issue.fields[name] ?? (dataType === "multi_select" ? [] : null),
        ] as const;
      }),
    ),
    subIssues: listSubIssues(issue, contract, target.repository, context),
    blockedBy: issue.blockedBy.map((blocker) => {
      return toLocalReference(blocker, target.repository, context);
    }),
    state: readState(issue),
    ...(issue.blockers.includes(contractNames.options.drafting)
      ? { claim: "existing" }
      : {}),
  };
}
