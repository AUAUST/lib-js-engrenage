import { array, nullish, number, object, picklist, string } from "valibot";

import { isArray } from "@auaust/toolkit";

import { validate } from "#foundation/options";
import {
  fetchLinkedIssues,
  splitRepository,
} from "#metalbrain/planning/issues/api";
import { fetchIssueParent } from "#metalbrain/planning/issues/contract/operations/fetchIssueParent.ts";
import { readFieldValues } from "#metalbrain/planning/issues/contract/utils/readFieldValues.ts";
import type {
  FetchedIssue,
  IssueAccess,
} from "#metalbrain/planning/issues/contract/types";

const issueSchema = object({
  id: number(),
  node_id: string(),
  number: number(),
  title: string(),
  body: nullish(string()),
  state: picklist(["open", "closed"]),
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
    fetchLinkedIssues(client, { repository, number }, "sub-issues"),
    fetchIssueParent(access, number),
    fetchLinkedIssues(client, { repository, number }, "blockers"),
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
    subIssues,
    parent,
    blockedBy,
  };
}
