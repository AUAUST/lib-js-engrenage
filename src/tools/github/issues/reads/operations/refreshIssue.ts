import { RequestError } from "@octokit/request-error";
import {
  array,
  nullish,
  number,
  object,
  picklist,
  string,
  unknown,
} from "valibot";

import { isString } from "@auaust/toolkit";
import { record } from "@auaust/toolkit/object";

import { validate } from "#foundation/options/index.ts";
import {
  readApiIssue,
  readApiRepository,
  splitRepository,
  type GithubAccess,
} from "#tools/github/issues/api/index.ts";
import { readFieldValues } from "#tools/github/issues/contract/index.ts";
import { listPageSize } from "#tools/github/issues/reads/constants.ts";
import type { CachedComment } from "#tools/github/issues/reads/types/CachedComment.ts";
import type { CachedList } from "#tools/github/issues/reads/types/CachedList.ts";
import type { CachedRelation } from "#tools/github/issues/reads/types/CachedRelation.ts";
import type { IssueCopy } from "#tools/github/issues/reads/types/IssueCopy.ts";

const stateSchema = picklist(["open", "closed"]);

// @debt repeats the REST issue fields `fetchIssue` validates; one schema of the REST issue object in `contract` would serve both
const issueSchema = object({
  number: number(),
  title: string(),
  body: nullish(string()),
  state: stateSchema,
  state_reason: nullish(string()),
  type: nullish(object({ name: string() })),
  labels: nullish(array(object({ name: string() })), []),
  issue_field_values: nullish(array(unknown()), []),
  parent_issue_url: nullish(string()),
  comments: number(),
  sub_issues_summary: object({ total: number() }),
  issue_dependencies_summary: object({ total_blocked_by: number() }),
});

const relationsSchema = array(
  object({
    number: number(),
    title: string(),
    state: stateSchema,
    repository_url: string(),
  }),
);

const commentsSchema = array(
  object({
    id: number(),
    user: nullish(object({ login: string() })),
    created_at: string(),
    body: nullish(string()),
  }),
);

const listRoutes = {
  subIssues: "GET /repos/{owner}/{repo}/issues/{issue_number}/sub_issues",
  blockedBy: "GET /repos/{owner}/{repo}/issues/{issue_number}/dependencies/blocked_by",
  comments: "GET /repos/{owner}/{repo}/issues/{issue_number}/comments",
} as const satisfies Readonly<Record<CachedList, string>>;

interface IssueRoute {
  readonly owner: string;
  readonly repo: string;
  readonly issue_number: number;
}

interface Fetched {
  readonly data: unknown;
  readonly etag: string | undefined;
}

function readString(header: unknown): string | undefined {
  return isString(header) ? header : undefined;
}

async function requestChanged(
  request: () => Promise<{ data: unknown; headers: Record<string, unknown> }>,
): Promise<
  | { readonly data: unknown; readonly headers: Record<string, unknown> }
  | undefined
> {
  try {
    return await request();
  } catch (error) {
    if (error instanceof RequestError && error.status === 304) {
      return;
    }

    throw error;
  }
}

/**
 * The list unless it answers `304` to `etag`; a list spanning several pages
 * carries no ETag, since its first page's leaves later pages unobserved.
 */
async function fetchList(
  { client }: GithubAccess,
  list: CachedList,
  route: IssueRoute,
  etag: string | undefined,
): Promise<Fetched | undefined> {
  const response = await requestChanged(() => {
    return client.request(listRoutes[list], {
      ...route,
      per_page: listPageSize,
      headers: etag === undefined ? {} : { "if-none-match": etag },
    });
  });

  if (response === undefined) {
    return;
  }

  if (readString(response.headers["link"])?.includes('rel="next"') === true) {
    return {
      data: await client.paginate(listRoutes[list], {
        ...route,
        per_page: listPageSize,
      }),
      etag: undefined,
    };
  }

  return {
    data: response.data,
    etag: readString(response.headers["etag"]),
  };
}

function readRelations(data: unknown, subject: string): CachedRelation[] {
  return validate(relationsSchema, data, subject).map(
    ({ number, title, state, repository_url }) => {
      return {
        repository: readApiRepository(repository_url),
        number,
        state,
        title,
      };
    },
  );
}

function readComments(data: unknown, subject: string): CachedComment[] {
  return validate(commentsSchema, data, subject).map(
    ({ id, user, created_at, body }) => {
      return {
        id,
        author: user?.login ?? "ghost",
        created: created_at,
        body: body ?? "",
      };
    },
  );
}

interface ListRequest {
  readonly access: GithubAccess;
  readonly route: IssueRoute;
  readonly label: string;
}

/**
 * The list's items and ETag once the issue's own request settled: empty when the
 * issue counts none, `response` when the conditional request answered `200`,
 * `held` when it answered `304`, otherwise fetched afresh when the fetched issue
 * counts items the copy lacks.
 */
async function settleList<Item>(
  { access, route, label }: ListRequest,
  {
    list,
    read,
    held,
    etag,
    response,
    count,
  }: {
    list: CachedList;
    read(data: unknown, subject: string): Item[];
    held: readonly Item[];
    etag: string | undefined;
    response: Fetched | undefined;
    count: number | undefined;
  },
): Promise<{
  readonly items: readonly Item[];
  readonly etag: string | undefined;
}> {
  if (count === 0) {
    return { items: [], etag: undefined };
  }

  const subject = `${list} of ${label}`;

  if (response !== undefined) {
    return { items: read(response.data, subject), etag: response.etag };
  }

  if (held.length > 0 || count === undefined) {
    return { items: held, etag };
  }

  const fetched = await fetchList(access, list, route, undefined);

  return fetched === undefined
    ? { items: [], etag: undefined }
    : { items: read(fetched.data, subject), etag: fetched.etag };
}

/**
 * Fetches the issue, or refreshes `cached` with conditional requests sent
 * together on the issue and on each list it holds, refetching only what answers
 * other than `304`; `undefined` when everything answers `304`.
 */
export async function refreshIssue(
  access: GithubAccess,
  number: number,
  cached: IssueCopy | undefined,
): Promise<IssueCopy | undefined> {
  const { client, repository } = access;

  const route = { ...splitRepository(repository), issue_number: number };

  const label = `${repository}#${number}`;

  const etags = cached?.issue.etags ?? {};

  const held = {
    subIssues: cached?.issue.subIssues ?? [],
    blockedBy: cached?.issue.blockedBy ?? [],
    comments: cached?.comments ?? [],
  };

  function requestHeld(list: CachedList) {
    return held[list].length > 0
      ? fetchList(access, list, route, etags[list])
      : Promise.resolve(undefined);
  }

  const [response, subIssues, blockedBy, comments] = await Promise.all([
    requestChanged(() => {
      return client.request("GET /repos/{owner}/{repo}/issues/{issue_number}", {
        ...route,
        headers: etags.issue === undefined
          ? {}
          : { "if-none-match": etags.issue },
      });
    }),
    requestHeld("subIssues"),
    requestHeld("blockedBy"),
    requestHeld("comments"),
  ]);

  if (
    cached !== undefined &&
    [response, subIssues, blockedBy, comments].every((answer) => {
      return answer === undefined;
    })
  ) {
    return;
  }

  const fetched = response === undefined
    ? undefined
    : validate(issueSchema, response.data, `issue ${label}`);

  const request = {
    access,
    route,
    label,
  };

  const [
    settledSubIssues,
    settledBlockedBy,
    settledComments,
  ] = await Promise.all([
    settleList(request, {
      list: "subIssues",
      read: readRelations,
      held: held.subIssues,
      etag: etags.subIssues,
      response: subIssues,
      count: fetched?.sub_issues_summary.total,
    }),
    settleList(request, {
      list: "blockedBy",
      read: readRelations,
      held: held.blockedBy,
      etag: etags.blockedBy,
      response: blockedBy,
      count: fetched?.issue_dependencies_summary.total_blocked_by,
    }),
    settleList(request, {
      list: "comments",
      read: readComments,
      held: held.comments,
      etag: etags.comments,
      response: comments,
      count: fetched?.comments,
    }),
  ]);

  const issueEtag = response === undefined
    ? etags.issue
    : readString(response.headers["etag"]);

  const etagEntries = [
    ["issue", issueEtag],
    ["subIssues", settledSubIssues.etag],
    ["blockedBy", settledBlockedBy.etag],
    ["comments", settledComments.etag],
  ] as const;

  const lists = {
    subIssues: settledSubIssues.items,
    blockedBy: settledBlockedBy.items,
    etags: record(etagEntries.filter(([, etag]) => etag !== undefined)),
  };

  if (fetched === undefined) {
    if (cached === undefined) {
      throw new Error(`GitHub answered 304 for ${label} without a cached copy`);
    }

    return {
      issue: { ...cached.issue, ...lists },
      body: cached.body,
      comments: settledComments.items,
    };
  }

  return {
    issue: {
      repository,
      number: fetched.number,
      title: fetched.title,
      state: fetched.state,
      stateReason: fetched.state_reason ?? undefined,
      type: fetched.type?.name,
      labels: fetched.labels.map(({ name }) => name),
      fields: readFieldValues(fetched.issue_field_values, `fields of ${label}`),
      parent: fetched.parent_issue_url == null
        ? undefined
        : readApiIssue(fetched.parent_issue_url),
      ...lists,
    },
    body: fetched.body ?? "",
    comments: settledComments.items,
  };
}
