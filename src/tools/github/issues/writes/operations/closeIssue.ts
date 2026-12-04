import { number, object } from "valibot";

import { validate } from "#foundation/options/index.ts";
import {
  splitRepository,
  type GithubClient,
} from "#tools/github/issues/api/index.ts";
import { closeReasonParameters } from "#tools/github/issues/contract/constants.ts";
import {
  findIssueStem,
  locateDraft,
  refreshAfterWrites,
  resolveIssueReadContext,
  resolveIssueReference,
} from "#tools/github/issues/reads/index.ts";
import { writeIssueComment } from "#tools/github/issues/writes/operations/writeIssueComment.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { IssueLocation } from "#tools/github/issues/contract/index.ts";
import type { CloseReason } from "#tools/github/issues/writes/types/CloseReason.ts";

const issueSchema = object({ id: number() });

async function fetchIssueId(
  client: GithubClient,
  location: IssueLocation,
): Promise<number> {
  const { data } = await client.request(
    "GET /repos/{owner}/{repo}/issues/{issue_number}",
    {
      ...splitRepository(location.repository),
      issue_number: location.number,
    },
  );

  return validate(
    issueSchema,
    data,
    `issue ${location.repository}#${location.number}`,
  ).id;
}

/**
 * Closes the issue `reference` names for `reason`, after posting `comment` on
 * it when given, linking the issue `duplicateOf` names as its canonical issue,
 * then refreshes its cached copy.
 *
 * @throws {Error} Before any request, when `duplicateOf` and the `duplicate`
 * reason come apart, or when the issue has a local draft, whose `state`
 * `publish` sends.
 */
export async function closeIssue(
  config: LoadedConfig,
  reference: string,
  {
    reason,
    duplicateOf,
    comment,
  }: {
    reason: CloseReason;
    duplicateOf: string | undefined;
    comment: string | undefined;
  },
): Promise<IssueLocation> {
  if (reason === "duplicate" && duplicateOf === undefined) {
    throw new Error(
      `${reference}: closing as duplicate takes --duplicate-of <ref>, naming the canonical issue`,
    );
  }

  if (reason !== "duplicate" && duplicateOf !== undefined) {
    throw new Error(
      `${reference}: --duplicate-of takes the \`duplicate\` reason, not \`${reason}\``,
    );
  }

  if (comment?.trim() === "") {
    throw new Error(`${reference}: the closing comment is empty`);
  }

  const context = await resolveIssueReadContext(config);

  const location = resolveIssueReference(reference, "close", context);

  const stem = findIssueStem(location, context);

  const draft = stem === undefined ? undefined : locateDraft(stem);

  if (draft !== undefined && (await context.filesystem.exists(draft))) {
    throw new Error(
      `${draft} exists: set its \`state\` and publish it to close ${reference}, or delete it first`,
    );
  }

  const client = await context.client();

  const canonical = duplicateOf === undefined
    ? undefined
    : await fetchIssueId(
        client,
        resolveIssueReference(duplicateOf, "close", context),
      );

  const route = {
    ...splitRepository(location.repository),
    issue_number: location.number,
  };

  return refreshAfterWrites(config, async (wrote) => {
    wrote(location);

    if (comment !== undefined) {
      await writeIssueComment(client, location, {
        body: comment,
        edit: undefined,
      });
    }

    await client.request("PATCH /repos/{owner}/{repo}/issues/{issue_number}", {
      ...route,
      state: "closed",
      state_reason: closeReasonParameters[reason],
      ...(canonical === undefined ? {} : { duplicate_issue_id: canonical }),
    });

    return location;
  });
}
