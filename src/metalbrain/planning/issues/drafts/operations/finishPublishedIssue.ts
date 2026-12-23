import { Document } from "yaml";

import { isArray } from "@auaust/toolkit";
import { assemble } from "@auaust/toolkit/array";

import { renderReference } from "#foundation/references";
import { writeFieldValue } from "#metalbrain/planning/issues/drafts/operations/writeFieldValue.ts";
import { findPublishedLocation } from "#metalbrain/planning/issues/drafts/utils/findPublishedLocation.ts";
import { listPublishedFieldValues } from "#metalbrain/planning/issues/drafts/utils/listPublishedFieldValues.ts";
import { locateFetchedIssue } from "#metalbrain/planning/issues/drafts/utils/locateFetchedIssue.ts";
import { renderDraft } from "#metalbrain/planning/issues/drafts/utils/renderDraft.ts";
import { locateDraft } from "#metalbrain/planning/issues/reads";
import type {
  Publication,
  PublishedDraft,
} from "#metalbrain/planning/issues/drafts/types";

interface PublishedIssueReport {
  readonly diff: readonly string[];
  readonly summary: string;
}

export async function finishPublishedIssue(
  publication: Publication,
  draft: PublishedDraft,
  body: string,
): Promise<PublishedIssueReport> {
  const { host, context, numbers } = publication;

  const { filesystem, root } = host.workspace;

  const location = findPublishedLocation(draft, context, numbers);

  if (
    draft.access.repository === context.repository &&
    draft.manifest.claim !== "existing"
  ) {
    const [blockers] = listPublishedFieldValues(
      publication,
      draft,
      false,
    ).filter(({ field }) => {
      return field.name === publication.context.contractNames.fields.blockers;
    });

    if (blockers !== undefined) {
      await writeFieldValue(
        draft.access,
        location.number,
        blockers.field,
        assemble(isArray(blockers.value) && blockers.value, [
          publication.context.contractNames.options.drafting,
        ]),
        blockers.value,
      );
    }
  }

  const printed = await host.git.diffContent(
    root,
    locateFetchedIssue(draft.stem),
    renderDraft(new Document(draft.draft.manifest.toJS()), body),
  );

  const diff = printed.trimEnd();

  await filesystem.remove(locateDraft(draft.stem));

  await filesystem.remove(locateFetchedIssue(draft.stem));

  await host.settler.settle();

  return {
    diff: diff === "" ? [] : diff.split("\n"),
    summary: `${draft.origin}: published as ${renderReference(location, draft.access.repository)}`,
  };
}
