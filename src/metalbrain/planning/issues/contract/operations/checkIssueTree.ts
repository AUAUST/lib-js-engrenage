import { assemble } from "@auaust/toolkit/array";

import {
  blockedByRule,
  planningSection,
} from "#metalbrain/planning/issues/contract/constants";
import { fetchIssueTree } from "#metalbrain/planning/issues/contract/operations/fetchIssueTree.ts";
import { findAncestors } from "#metalbrain/planning/issues/contract/operations/findAncestors.ts";
import { findMissingReferences } from "#metalbrain/planning/issues/contract/operations/findMissingReferences.ts";
import { listLocalCommits } from "#metalbrain/planning/issues/contract/operations/listLocalCommits.ts";
import { checkAncestorsReadiness } from "#metalbrain/planning/issues/contract/utils/checkAncestorsReadiness.ts";
import { checkIssueContract } from "#metalbrain/planning/issues/contract/utils/checkIssueContract.ts";
import { checkIssueReadiness } from "#metalbrain/planning/issues/contract/utils/checkIssueReadiness.ts";
import { checkNesting } from "#metalbrain/planning/issues/contract/utils/checkNesting.ts";
import { findContractMeaning } from "#metalbrain/planning/issues/contract/utils/findContractMeaning.ts";
import { findIssueShape } from "#metalbrain/planning/issues/contract/utils/findIssueShape.ts";
import { hasSection } from "#metalbrain/planning/issues/contract/utils/hasSection.ts";
import { isModelSection } from "#metalbrain/planning/issues/contract/utils/isModelSection.ts";
import { listFollowers } from "#metalbrain/planning/issues/contract/utils/listFollowers.ts";
import { listOpenSections } from "#metalbrain/planning/issues/contract/utils/listOpenSections.ts";
import { listOwnReferences } from "#metalbrain/planning/issues/contract/utils/listOwnReferences.ts";
import { parseIssueBody } from "#metalbrain/planning/issues/contract/utils/parseIssueBody.ts";
import { parseProvides } from "#metalbrain/planning/issues/contract/utils/parseProvides.ts";
import { toIssueKey } from "#metalbrain/planning/issues/contract/utils/toIssueKey.ts";
import type {
  BatchCandidate,
  ContractMeaning,
  ContractNames,
  IssueAccess,
  IssueCheckout,
  IssueLocation,
  IssueTree,
  IssueTreeCheck,
  LocatedIssue,
  ParsedIssueBody,
  ReadyIssue,
  WalkedIssue,
} from "#metalbrain/planning/issues/contract/types";

interface PlacedIssue {
  readonly tree: IssueTree;
  readonly location: IssueLocation;
  readonly parsed: ParsedIssueBody;
  readonly ancestors: readonly LocatedIssue[];
  readonly depth: number;
  readonly inTurn: boolean;
  readonly parentType?: string | undefined;
  readonly later: readonly IssueTree[];
}

function listModelSections(
  parsed: ParsedIssueBody,
  meaning: ContractMeaning | undefined,
) {
  if (meaning !== "task" && meaning !== "problem") {
    return [];
  }

  const named = assemble(
    parsed.header?.sections,
    parseProvides(parsed).flatMap(({ heading }) => {
      return heading ?? [];
    }),
  );

  return [...new Set(named.filter(isModelSection))];
}

function placeInWalkOrder(
  tree: IssueTree,
  ancestors: readonly LocatedIssue[],
  {
    types,
    isClosed,
    planDepth,
  }: {
    types: ContractNames["types"];
    isClosed(issue: IssueLocation & { readonly state: string }): boolean;
    planDepth: number;
  },
  inTurn = true,
  depth = 0,
  parentType?: string,
  nestedPlans = 0,
  later: readonly IssueTree[] = [],
): PlacedIssue[] {
  const location = {
    repository: tree.repository,
    number: tree.issue.number,
  };

  const isPlan = tree.issue.type === types.plan;

  const plans = depth > 0 && isPlan ? nestedPlans + 1 : nestedPlans;

  const walked = inTurn && plans < Math.max(planDepth, 1);

  const located = { ...tree.issue, repository: tree.repository };

  const below = isPlan ? [located] : [...ancestors, located];

  return [
    ...tree.subIssues.flatMap((sub, index) => {
      const subInTurn = (
        walked &&
        (tree.issue.type === types.segment ||
          tree.subIssues.slice(0, index).every((earlier) => {
            return isClosed({
              repository: earlier.repository,
              number: earlier.issue.number,
              state: earlier.issue.state,
            });
          }))
      );

      return placeInWalkOrder(
        sub,
        below,
        {
          types,
          isClosed,
          planDepth,
        },
        subInTurn,
        depth + 1,
        tree.issue.type,
        plans,
        tree.issue.type === types.segment
          ? []
          : tree.subIssues.slice(index + 1),
      );
    }),
    {
      tree,
      location,
      parsed: parseIssueBody(tree.issue.body),
      ancestors,
      depth,
      inTurn: walked,
      parentType,
      later,
    },
  ];
}

async function findMissing(
  access: IssueAccess,
  placed: readonly Pick<PlacedIssue, "location" | "parsed">[],
  known: ReadonlySet<string>,
): Promise<ReadonlySet<string>> {
  const unknown = new Map<string, Set<number>>();

  for (const { location, parsed } of placed) {
    for (const number of listOwnReferences(parsed, location.repository)) {
      const reference = { repository: location.repository, number };

      if (known.has(toIssueKey(reference))) {
        continue;
      }

      const numbers = unknown.get(location.repository) ?? new Set();

      unknown.set(location.repository, numbers.add(number));
    }
  }

  const missing = await Promise.all(
    [...unknown].map(async ([repository, numbers]) => {
      const found = await findMissingReferences({ ...access, repository }, [
        ...numbers,
      ]);

      return found.map((number) => toIssueKey({ repository, number }));
    }),
  );

  return new Set(missing.flat());
}

export async function checkIssueTree(
  access: IssueAccess,
  number: number,
  {
    checkouts = [],
    planDepth = 1,
  }: { checkouts?: readonly IssueCheckout[]; planDepth?: number } = {},
): Promise<IssueTreeCheck> {
  const { repository } = access;

  const [{ tree, ancestors: above }, commits] = await Promise.all([
    fetchIssueTree(access, number),
    listLocalCommits(checkouts),
  ]);

  const { chain: ancestors, findings: chainFindings } = above.length === 0
    ? { chain: [], findings: [] }
    : await findAncestors(access, tree.issue);

  function isClosed(issue: IssueLocation & { readonly state: string }) {
    return issue.state === "closed" || commits.closedBy(issue) !== undefined;
  }

  const placed = placeInWalkOrder(tree, ancestors, {
    types: access.contractNames.types,
    isClosed,
    planDepth,
  });

  const missing = await findMissing(
    access,
    [
      ...ancestors.map((ancestor) => {
        return {
          location: {
            repository: ancestor.repository,
            number: ancestor.number,
          },
          parsed: parseIssueBody(ancestor.body),
        };
      }),
      ...placed,
    ],
    new Set(
      [
        ...ancestors,
        ...placed.map(({ location }) => {
          return location;
        }),
      ].map(toIssueKey),
    ),
  );

  function listMissing(location: IssueLocation, references: readonly number[]) {
    return references.filter((reference) => {
      return missing.has(
        toIssueKey({ repository: location.repository, number: reference }),
      );
    });
  }

  const walked = placed.map(
    ({
      tree: { issue },
      location,
      parsed,
      ancestors: chain,
      depth,
      inTurn,
      parentType,
      later,
    }) => {
      const closed = isClosed({ ...location, state: issue.state });

      const meaning = findContractMeaning(access.contractNames, issue.type);

      const shapeAudience = meaning === undefined
        ? undefined
        : findIssueShape(meaning, parsed, issue.subIssues.length).audience;

      // @debt Readiness takes only an agent audience, so a Housekeeping parent (orchestrator) or a plan or segment (verification) is checked as a worker's leaf would be.
      const audience = shapeAudience === "debugger" ? "debugger" : "worker";

      const closedBy = issue.state === "open"
        ? commits.closedBy(location)
        : undefined;

      const report: WalkedIssue = {
        ...location,
        depth,
        type: issue.type,
        state: issue.state,
        closedBy,
        blockers: issue.blockers,
        findings: closed
          ? []
          : [
              ...checkNesting(
                meaning,
                findContractMeaning(access.contractNames, parentType),
              ),
              ...checkIssueContract(issue.body, meaning, access.contractNames, {
                subIssues: issue.subIssues.length,
                complete: true,
              }),
              ...checkIssueReadiness(
                {
                  issue,
                  repository: location.repository,
                  currentRepository: repository,
                  contractNames: access.contractNames,
                  parsed,
                  ancestors: chain,
                  missingReferences: listMissing(
                    location,
                    listOwnReferences(parsed, location.repository),
                  ),
                  commits,
                  // @debt `checkIssueReadiness` skips prerequisites, the header chain and missing references for a debugger outside dispatch, so the walk passes `dispatch` for a debugger leaf to match the hook; readiness could take the checks it runs apart from the audience.
                  dispatch: audience === "debugger",
                },
                audience,
              ),
              ...checkAncestorsReadiness(
                {
                  chain,
                  currentRepository: repository,
                  contractNames: access.contractNames,
                  commits,
                  missingReferences(ancestor) {
                    return listMissing(
                      ancestor,
                      listOwnReferences(
                        parseIssueBody(ancestor.body),
                        ancestor.repository,
                      ),
                    );
                  },
                },
                audience,
              ),
              ...(depth === 0 ? chainFindings : []),
            ],
        openSections: listOpenSections(parsed),
        modelSections: closed ? [] : listModelSections(parsed, meaning),
        towards: commits.towards(location),
        closes: commits.closes(location),
      };

      const candidate: BatchCandidate = {
        location,
        title: issue.title,
        closed,
        audience: shapeAudience,
        readyOnceUnblocked: (
          !closed &&
          issue.subIssues.every(isClosed) &&
          report.findings.every(({ rule }) => rule === blockedByRule) &&
          shapeAudience !== undefined
        ),
        remainder: report.towards.length > 0,
        openBlockers: issue.blockedBy.filter((blocker) => !isClosed(blocker)),
        later,
      };

      const ready = (
        inTurn && candidate.readyOnceUnblocked && report.findings.length === 0
      );

      const planningDue = (
        inTurn && !closed && hasSection(parsed, planningSection)
      )
        ? location
        : undefined;

      return {
        report,
        candidate,
        ready,
        planningDue,
      };
    },
  );

  const candidates = walked.map(({ candidate }) => candidate);

  return {
    repository,
    checkouts,
    issues: walked.map(({ report }) => report),
    ready: walked.flatMap(({ ready, candidate }): ReadyIssue[] => {
      return ready && candidate.audience !== undefined
        ? [
            {
              ...candidate.location,
              title: candidate.title,
              audience: candidate.audience,
              remainder: candidate.remainder,
              followers: listFollowers(candidate, candidates),
            },
          ]
        : [];
    }),
    planningDue: walked
      .map(({ planningDue }) => planningDue)
      .filter((issue): issue is IssueLocation => issue !== undefined),
    finished: isClosed({
      repository: tree.repository,
      number: tree.issue.number,
      state: tree.issue.state,
    }),
  };
}
