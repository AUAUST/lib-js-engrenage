import {
  array,
  nullish,
  number,
  object,
  picklist,
  string,
  type InferOutput,
} from "valibot";

import { isArray } from "@auaust/toolkit";

import { validate } from "#foundation/options/index.ts";
import {
  readApiRepository,
  splitRepository,
} from "#tools/github/issues/api/index.ts";
import { fetchIssueParent } from "#tools/github/issues/contract/operations/fetchIssueParent.ts";
import { readFieldValues } from "#tools/github/issues/contract/utils/readFieldValues.ts";
import type { FetchedIssue } from "#tools/github/issues/contract/types/FetchedIssue.ts";
import type { IssueAccess } from "#tools/github/issues/contract/types/IssueAccess.ts";

const stateSchema = picklist(["open", "closed"]);

const relatedSchema = array(
  object({
    id: number(),
    number: number(),
    state: stateSchema,
    repository_url: string(),
  }),
);

function toRelated(
  related: InferOutput<typeof relatedSchema>,
): FetchedIssue["subIssues"] {
  return related.map(({ id, number, state, repository_url }) => {
    return {
      id,
      number,
      state,
      repository: readApiRepository(repository_url),
    };
  });
}

const issueSchema = object({
  id: number(),
  node_id: string(),
  number: number(),
  title: string(),
  body: nullish(string()),
  state: stateSchema,
  state_reason: nullish(string()),
  type: nullish(object({ name: string() })),
  labels: nullish(array(object({ name: string() })), []),
});

export async function fetchIssue(
  access: IssueAccess,
  number: number,
): Promise<FetchedIssue> {
  const { repository, client, contractNames } = access;

  const route = {
    ...splitRepository(repository),
    issue_number: number,
  };

  const [issue, fieldValues, subIssues, parent, blockedBy] = await Promise.all([
    client.request("GET /repos/{owner}/{repo}/issues/{issue_number}", route),
    client.paginate(
      "GET /repos/{owner}/{repo}/issues/{issue_number}/issue-field-values",
      route,
    ),
    client.paginate(
      "GET /repos/{owner}/{repo}/issues/{issue_number}/sub_issues",
      route,
    ),
    fetchIssueParent(access, number),
    client.paginate(
      "GET /repos/{owner}/{repo}/issues/{issue_number}/dependencies/blocked_by",
      route,
    ),
  ]);

  const checked = validate(issueSchema, issue.data, `issue #${number}`);

  const fields = readFieldValues(fieldValues, `fields of #${number}`);

  const blockers = fields[contractNames.fields.blockers];

  return {
    id: checked.id,
    nodeId: checked.node_id,
    number: checked.number,
    title: checked.title,
    body: checked.body ?? "",
    state: checked.state,
    stateReason: checked.state_reason ?? undefined,
    type: checked.type?.name,
    labels: checked.labels.map(({ name }) => name),
    fields,
    blockers: isArray(blockers) ? blockers : [],
    subIssues: toRelated(
      validate(relatedSchema, subIssues, `sub-issues of #${number}`),
    ),
    parent,
    blockedBy: toRelated(
      validate(relatedSchema, blockedBy, `blockers of #${number}`),
    ),
  };
}
