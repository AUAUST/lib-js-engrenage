import { assemble } from "@auaust/toolkit/array";

import { renderReference } from "#foundation/references";
import { renderLocalCommit } from "#metalbrain/planning/issues/contract/utils/renderLocalCommit.ts";
import type {
  BriefedIssue,
  IssueLocation,
  IssueTreeCheck,
  WalkedIssue,
} from "#metalbrain/planning/issues/contract/types";

function formatState(issue: WalkedIssue) {
  return issue.closedBy === undefined
    ? issue.state
    : `closed by unpushed commit ${renderLocalCommit(issue.closedBy, issue)}`;
}

interface IssueNode {
  readonly issue: WalkedIssue;
  readonly children: readonly IssueNode[];
}

function isClosed({ state, closedBy }: WalkedIssue) {
  return state === "closed" || closedBy !== undefined;
}

function listDescendants({ children }: IssueNode): readonly WalkedIssue[] {
  return children.flatMap((child) => {
    return [child.issue, ...listDescendants(child)];
  });
}

function formatClosedDescendant(issue: WalkedIssue, repository: string) {
  const reference = renderReference(issue, repository);

  return issue.closedBy === undefined
    ? reference
    : `${reference} (unpushed ${renderLocalCommit(issue.closedBy, issue)})`;
}

function formatBriefed(
  issue: BriefedIssue,
  repository: string,
  remainder = false,
) {
  const role = remainder ? `${issue.audience} remainder` : issue.audience;

  return `${renderReference(issue, repository)} ${role} "${issue.title}"`;
}

function isReady(issue: WalkedIssue, ready: readonly IssueLocation[]) {
  return ready.some(({ repository, number }) => {
    return repository === issue.repository && number === issue.number;
  });
}

function formatIssue(
  node: IssueNode,
  repository: string,
  ready: readonly IssueLocation[],
): readonly string[] {
  const { issue } = node;

  const indent = "  ".repeat(issue.depth);

  const descendants = isClosed(issue) ? listDescendants(node) : [];

  const collapsed = (
    isClosed(issue) &&
    !descendants.some((descendant) => {
      return isReady(descendant, ready);
    })
  );

  const closed = collapsed ? descendants.filter(isClosed) : [];

  const open = descendants.filter((descendant) => !isClosed(descendant));

  const details = assemble(
    issue.blockers.length > 0 && [`Blockers: ${issue.blockers.join(", ")}`],
    issue.findings.map(({ rule, message }) => {
      return `[${rule}] ${message}`;
    }),
    issue.openSections.length > 0 && [
      `Open: ${issue.openSections
        .map((name) => {
          return `**${name}**`;
        })
        .join(", ")}`,
    ],
    issue.modelSections.length > 0 && [
      `Model: ${issue.modelSections.join(", ")}`,
    ],
    issue.towards.map((commit) => {
      return `Towards: ${renderLocalCommit(commit, issue)} ${commit.subject}`;
    }),
    issue.closes.map((commit) => {
      return `Closes: ${renderLocalCommit(commit, issue)} ${commit.subject}`;
    }),
    open.length > 0 && [
      `Warning: closed with open sub-issues ${open
        .map((descendant) => renderReference(descendant, repository))
        .join(", ")}`,
    ],
    closed.length > 0 && [
      `Closed sub-issues: ${closed.length} (${closed
        .map((descendant) => formatClosedDescendant(descendant, repository))
        .join(", ")})`,
    ],
  );

  return assemble(
    [
      `${indent}${renderReference(issue, repository)} ${issue.type ?? "untyped"}: ${formatState(issue)}`,
    ],
    details.map((line) => {
      return `${indent}  ${line}`;
    }),
    !collapsed &&
      node.children.flatMap((child) => {
        return formatIssue(child, repository, ready);
      }),
  );
}

// @debt Rebuilds the tree from `depth` after `checkIssueTree` flattened it to walk order; the check could return the tree it holds.
function toTree(issues: readonly WalkedIssue[]): readonly IssueNode[] {
  const subtrees: IssueNode[] = [];

  for (const issue of issues) {
    const start = subtrees.findIndex(({ issue: { depth } }) => {
      return depth > issue.depth;
    });

    const children = start === -1 ? [] : subtrees.splice(start);

    subtrees.push({ issue, children });
  }

  return subtrees;
}

export function formatIssueTreeCheck({
  repository,
  checkouts,
  issues,
  ready,
  planningDue,
  finished,
}: IssueTreeCheck): readonly string[] {
  const [next] = ready;

  return assemble(
    checkouts.length === 0
      ? ["Checkouts: none, no local commit read"]
      : checkouts.map(({ repository: checkout, ref }) => {
          return `Checkout: ${checkout} at ${ref}`;
        }),
    toTree(issues).flatMap((node) => {
      return formatIssue(node, repository, ready);
    }),
    planningDue.length > 0 && [
      `Planning due: ${planningDue
        .map((issue) => renderReference(issue, repository))
        .join(", ")}`,
    ],
    next === undefined
      ? [
          finished
            ? "Next: none, walk finished"
            : "Next: none, walk stuck: no open issue in turn within the plan depth has its sub-issues closed and no finding",
        ]
      : [
          `Ready: ${ready
            .map((issue) => {
              return formatBriefed(issue, repository, issue.remainder);
            })
            .join(", ")}`,
          ...ready
            .filter(({ followers }) => followers.length > 0)
            .map((issue) => {
              return `Followers of ${renderReference(issue, repository)}: ${issue.followers
                .map((follower) => formatBriefed(follower, repository))
                .join(", ")}`;
            }),
          `Next: ${renderReference(next, repository)}`,
        ],
  );
}
