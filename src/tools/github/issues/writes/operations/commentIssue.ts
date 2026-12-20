import { number, object, string } from "valibot";

import { validate } from "#foundation/options";
import {
  isMissingResource,
  readApiIssue,
  splitRepository,
  type GithubClient,
} from "#tools/github/issues/api";
import { isSameIssue, type IssueLocation } from "#tools/github/issues/contract";
import {
  refreshAfterWrites,
  resolveIssueReadContext,
  resolveIssueReference,
} from "#tools/github/issues/reads";
import { checkCommentCitations } from "#tools/github/issues/writes/operations/checkCommentCitations.ts";
import { checkCommentWordCap } from "#tools/github/issues/writes/operations/checkCommentWordCap.ts";
import { writeIssueComment } from "#tools/github/issues/writes/operations/writeIssueComment.ts";
import type { CitationPolicy } from "#metalbrain/records";
import type { LoadedConfig } from "#project/config";
import type { CommentPost } from "#tools/github/issues/writes/types";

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
 * `edit` of that issue with it, then refreshes the issue's cached copy, returning
 * the word-cap notices on `body`.
 */
export async function commentIssue(
  config: LoadedConfig,
  citations: CitationPolicy,
  reference: string,
  { body, edit }: { body: string; edit: number | undefined },
): Promise<CommentPost> {
  const context = await resolveIssueReadContext(config);

  const location = resolveIssueReference(reference, "comment", context);

  if (body.trim() === "") {
    throw new Error(
      `${reference}: the comment body is empty: pass its text or a file`,
    );
  }

  await checkCommentCitations(citations, reference, body);

  const warnings = await checkCommentWordCap(config, reference, body);

  const client = await context.client();

  if (edit !== undefined) {
    await checkCommentIssue(client, location, edit);
  }

  const written = await refreshAfterWrites(config, (wrote) => {
    wrote(location);

    return writeIssueComment(client, location, { body, edit });
  });

  return { ...written, warnings };
}
