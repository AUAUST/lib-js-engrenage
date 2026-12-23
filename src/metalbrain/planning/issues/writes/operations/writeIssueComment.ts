import { number, object } from "valibot";

import { validate } from "#foundation/options";
import {
  splitRepository,
  type GithubClient,
} from "#metalbrain/planning/issues/api";
import type { IssueLocation } from "#metalbrain/planning/issues/contract";
import type { CommentWrite } from "#metalbrain/planning/issues/writes/types";

const commentSchema = object({ id: number() });

/**
 * Posts `body` as a comment on the issue at `location`, or replaces comment
 * `edit` with it, leaving the cache to the caller, which reports `location`
 * as written; GitHub edits a comment by its id alone, so `edit` must be one
 * of the issue's comments.
 */
export async function writeIssueComment(
  client: GithubClient,
  location: IssueLocation,
  { body, edit }: { body: string; edit: number | undefined },
): Promise<CommentWrite> {
  const route = splitRepository(location.repository);

  const { data } = edit === undefined
    ? await client.request(
        "POST /repos/{owner}/{repo}/issues/{issue_number}/comments",
        {
          ...route,
          issue_number: location.number,
          body,
        },
      )
    : await client.request(
        "PATCH /repos/{owner}/{repo}/issues/comments/{comment_id}",
        {
          ...route,
          comment_id: edit,
          body,
        },
      );

  const { id } = validate(
    commentSchema,
    data,
    `comment on ${location.repository}#${location.number}`,
  );

  return {
    location,
    id,
    edited: edit !== undefined,
  };
}
