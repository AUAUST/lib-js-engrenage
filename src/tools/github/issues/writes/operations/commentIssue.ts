import { number, object, string } from "valibot";

import { validate } from "#foundation/options/index";
import {
  isMissingResource,
  readApiIssue,
  splitRepository,
  type GithubClient,
} from "#tools/github/issues/api/index";
import {
  isSameIssue,
  type IssueLocation,
} from "#tools/github/issues/contract/index";
import {
  refreshAfterWrites,
  resolveIssueReadContext,
  resolveIssueReference,
} from "#tools/github/issues/reads/index";
import type { LoadedConfig } from "#project/config/index";
import type { CommentWrite } from "#tools/github/issues/writes/types/CommentWrite";

const commentSchema = object({ id: number(), issue_url: string() });

/**
 * Fails unless comment `id` exists and belongs to the issue at `location`, since
 * GitHub edits a comment by its id alone, whatever issue holds it.
 */
async function checkCommentIssue(
  client: GithubClient,
  location: IssueLocation,
  id: number,
): Promise<void> {
  const label = `${location.repository}#${location.number}`;

  let data: unknown;

  try {
    ({ data } = await client.request(
      "GET /repos/{owner}/{repo}/issues/comments/{comment_id}",
      { ...splitRepository(location.repository), comment_id: id },
    ));
  } catch (error) {
    if (isMissingResource(error)) {
      throw new Error(`${label} holds no comment ${id}`, { cause: error });
    }

    throw error;
  }

  const comment = validate(commentSchema, data, `comment ${id} of ${label}`);

  if (!isSameIssue(readApiIssue(comment.issue_url), location)) {
    throw new Error(`${label} holds no comment ${id}`);
  }
}

/**
 * Posts `body` as a comment on the issue `reference` names, or replaces comment
 * `edit` of that issue with it, then refreshes the issue's cached copy.
 */
export async function commentIssue(
  config: LoadedConfig,
  reference: string,
  { body, edit }: { body: string; edit: number | undefined },
): Promise<CommentWrite> {
  const context = await resolveIssueReadContext(config);

  const location = resolveIssueReference(reference, "comment", context);

  if (body.trim() === "") {
    throw new Error(
      `${reference}: the comment body is empty: pass its text or a file`,
    );
  }

  const client = await context.client();

  if (edit !== undefined) {
    await checkCommentIssue(client, location, edit);
  }

  const route = splitRepository(location.repository);

  return refreshAfterWrites(config, async (wrote) => {
    wrote(location);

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
  });
}
