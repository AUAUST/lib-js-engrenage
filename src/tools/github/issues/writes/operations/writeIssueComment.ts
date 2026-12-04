import { number, object } from "valibot";

import { validate } from "#foundation/options/index.ts";
import {
  splitRepository,
  type GithubClient,
} from "#tools/github/issues/api/index.ts";
import type { IssueLocation } from "#tools/github/issues/contract/index.ts";
import type { CommentWrite } from "#tools/github/issues/writes/types/CommentWrite.ts";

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
