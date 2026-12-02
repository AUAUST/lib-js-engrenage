import {
  array,
  boolean,
  nullable,
  number,
  object,
  picklist,
  string,
  type InferOutput,
} from "valibot";

import { validate } from "#foundation/options/index";
import {
  createGithubClient,
  resolveCurrentRepository,
  splitRepository,
  type GithubClient,
} from "#tools/github/issues/api/index";
import { parseIssueBody } from "#tools/github/issues/contract/index";
import { listPageSize } from "#tools/github/issues/reads/constants";
import { resolveStemRepository } from "#tools/github/issues/reads/utils/resolveStemRepository";
import type { LoadedConfig } from "#project/config/index";
import type { IssueSearch } from "#tools/github/issues/reads/types/IssueSearch";
import type { IssueSearchState } from "#tools/github/issues/reads/types/IssueSearchState";
import type { IssueSummary } from "#tools/github/issues/reads/types/IssueSummary";

const locationSchema = object({
  number: number(),
  repository: object({ nameWithOwner: string() }),
});

const issueSchema = object({
  ...locationSchema.entries,
  title: string(),
  body: string(),
  state: picklist(["OPEN", "CLOSED"]),
  issueType: nullable(object({ name: string() })),
  labels: nullable(
    object({
      totalCount: number(),
      nodes: array(object({ name: string() })),
    }),
  ),
  parent: nullable(locationSchema),
});

const pageSchema = object({
  pageInfo: object({ hasNextPage: boolean(), endCursor: nullable(string()) }),
  nodes: array(issueSchema),
});

const listSchema = object({ repository: object({ issues: pageSchema }) });

const searchSchema = object({ search: pageSchema });

const pageInfo = "pageInfo { hasNextPage endCursor }";

const locationSelection = "number repository { nameWithOwner }";

const issueSelection = `${locationSelection} title body state issueType { name }
labels(first: ${listPageSize}) { totalCount nodes { name } }
parent { ${locationSelection} }`;

const listQuery = `query ($owner: String!, $name: String!, $states: [IssueState!], $after: String) {
  repository(owner: $owner, name: $name) {
    issues(states: $states, first: ${listPageSize}, after: $after, orderBy: { field: CREATED_AT, direction: DESC }) {
      ${pageInfo} nodes { ${issueSelection} }
    }
  }
}`;

const searchQuery = `query ($search: String!, $after: String) {
  search(query: $search, type: ISSUE, first: ${listPageSize}, after: $after) {
    ${pageInfo} nodes { ... on Issue { ${issueSelection} } }
  }
}`;

type IssueNode = InferOutput<typeof issueSchema>;

type IssuePage = InferOutput<typeof pageSchema>;

async function readPages(
  readPage: (after: string | null) => Promise<IssuePage>,
): Promise<readonly IssueNode[]> {
  const nodes: IssueNode[] = [];

  let after: string | null = null;

  do {
    const page = await readPage(after);

    nodes.push(...page.nodes);

    after = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (after !== null);

  return nodes;
}

/**
 * The issues of `repository` in `state`: every one without `query`, newest first,
 * otherwise those GitHub's issue search matches, in its order.
 */
function fetchIssues(
  client: GithubClient,
  repository: string,
  query: string | undefined,
  state: IssueSearchState,
): Promise<readonly IssueNode[]> {
  const subject = `issues of ${repository}`;

  if (query === undefined) {
    const { owner, repo } = splitRepository(repository);

    const states = state === "all" ? ["OPEN", "CLOSED"] : [state.toUpperCase()];

    return readPages(async (after) => {
      const response: unknown = await client.graphql(listQuery, {
        owner,
        name: repo,
        states,
        after,
      });

      return validate(listSchema, response, subject).repository.issues;
    });
  }

  const qualifiers = [
    `repo:${repository}`,
    "is:issue",
    ...(state === "all" ? [] : [`is:${state}`]),
  ];

  return readPages(async (after) => {
    const response: unknown = await client.graphql(searchQuery, {
      search: [...qualifiers, query].join(" "),
      after,
    });

    return validate(searchSchema, response, subject).search;
  });
}

function toSummary(node: IssueNode): IssueSummary {
  const { labels, parent } = node;

  const label = `${node.repository.nameWithOwner}#${node.number}`;

  if (labels !== null && labels.totalCount > labels.nodes.length) {
    throw new Error(
      `${label} has ${labels.totalCount} labels, more than the ${listPageSize} a search reads`,
    );
  }

  return {
    repository: node.repository.nameWithOwner,
    number: node.number,
    state: node.state === "OPEN" ? "open" : "closed",
    type: node.issueType?.name,
    title: node.title,
    labels: labels?.nodes.map(({ name }) => name) ?? [],
    parent: parent === null
      ? undefined
      : {
          repository: parent.repository.nameWithOwner,
          number: parent.number,
        },
    gist: parseIssueBody(node.body).header?.gist,
  };
}

/**
 * Searches the issues of the current repository, or of the registered one `short`
 * names, with GitHub's issue search syntax, listing every issue in `state` without
 * a query; results are not cached, since they lack the lists a cached copy holds.
 */
export async function searchIssues(
  config: LoadedConfig,
  {
    query,
    state,
    short,
  }: {
    query: string | undefined;
    state: IssueSearchState;
    short: string | undefined;
  },
): Promise<IssueSearch> {
  const [{ repositories }, current, client] = await Promise.all([
    config.resolve("github"),
    resolveCurrentRepository(config.context.root),
    createGithubClient(),
  ]);

  const repository = resolveStemRepository(short, "search", {
    repository: current,
    registry: await repositories(),
  });

  const issues = await fetchIssues(client, repository, query, state);

  return {
    repository,
    query,
    state,
    issues: issues.map(toSummary),
  };
}
