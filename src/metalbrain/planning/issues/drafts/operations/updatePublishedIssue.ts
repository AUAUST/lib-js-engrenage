import { splitRepository } from "#metalbrain/planning/issues/api";
import { closeReasonParameters } from "#metalbrain/planning/issues/contract/constants";
import { issueTypeMutation } from "#metalbrain/planning/issues/drafts/constants";
import { writeFieldValue } from "#metalbrain/planning/issues/drafts/operations/writeFieldValue.ts";
import { findPublishedLocation } from "#metalbrain/planning/issues/drafts/utils/findPublishedLocation.ts";
import { findTypeNodeId } from "#metalbrain/planning/issues/drafts/utils/findTypeNodeId.ts";
import { listPublishedFieldValues } from "#metalbrain/planning/issues/drafts/utils/listPublishedFieldValues.ts";
import { renderDraftReferences } from "#metalbrain/planning/issues/drafts/utils/renderDraftReferences.ts";
import type {
  Publication,
  PublishedDraft,
} from "#metalbrain/planning/issues/drafts/types";

export async function updatePublishedIssue(
  publication: Publication,
  draft: PublishedDraft,
  body: string,
): Promise<void> {
  const { manifest, remote, access, target } = draft;

  const {
    number,
  } = findPublishedLocation(draft, publication.context, publication.numbers);

  const { state } = manifest;

  await access.client.request(
    "PATCH /repos/{owner}/{repo}/issues/{issue_number}",
    {
      ...splitRepository(access.repository),
      issue_number: number,
      title: renderDraftReferences(
        manifest.title,
        access.repository,
        publication.context,
        publication.numbers,
      ),
      body,
      ...(manifest.labels === undefined
        ? {}
        : { labels: [...manifest.labels] }),
      ...(state === undefined
        ? {}
        : state === "open"
          ? { state: "open" as const }
          : {
              state: "closed" as const,
              state_reason: closeReasonParameters[state],
            }),
    },
  );

  if (remote?.type !== manifest.type) {
    await access.client.graphql(issueTypeMutation, {
      issueId: remote?.nodeId,
      issueTypeId: findTypeNodeId(target, manifest.type),
    });
  }

  const drafting = (
    access.repository === publication.context.repository ||
    remote?.blockers.includes(
      publication.context.contractNames.options.drafting,
    ) === true
  );

  for (const { field, value } of listPublishedFieldValues(
    publication,
    draft,
    drafting,
  )) {
    await writeFieldValue(
      access,
      number,
      field,
      remote?.fields[field.name],
      value,
    );
  }
}
