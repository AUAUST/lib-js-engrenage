import { isArray, isPlainObject, isString } from "@auaust/toolkit";
import { assemble } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { validate } from "#foundation/options";
import { parseStem } from "#foundation/references";
import { fetchIssue, isSameIssue } from "#metalbrain/planning/issues/contract";
import { readDraft } from "#metalbrain/planning/issues/drafts/operations/readDraft.ts";
import { createManifestSchema } from "#metalbrain/planning/issues/drafts/utils/createManifestSchema.ts";
import { findPublishedLocation } from "#metalbrain/planning/issues/drafts/utils/findPublishedLocation.ts";
import { listDraftReferences } from "#metalbrain/planning/issues/drafts/utils/listDraftReferences.ts";
import { locateFetchedIssue } from "#metalbrain/planning/issues/drafts/utils/locateFetchedIssue.ts";
import { mergeDraftBody } from "#metalbrain/planning/issues/drafts/utils/mergeDraftBody.ts";
import { mergeDraftManifest } from "#metalbrain/planning/issues/drafts/utils/mergeDraftManifest.ts";
import { readIssueManifest } from "#metalbrain/planning/issues/drafts/utils/readIssueManifest.ts";
import { toDraftBody } from "#metalbrain/planning/issues/drafts/utils/toDraftBody.ts";
import { locateDraft, resolveStem } from "#metalbrain/planning/issues/reads";
import type {
  Publication,
  PublishedDraft,
} from "#metalbrain/planning/issues/drafts/types";

type Manifest = Readonly<Record<string, unknown>>;

function toManifest(value: unknown): Manifest {
  return isPlainObject(value) ? value : {};
}

function listClaimedReferences(value: unknown) {
  return (isArray(value) ? value : []).map((entry: unknown) => {
    if (isString(entry)) {
      return entry;
    }

    return isPlainObject(entry) && isString(entry.ref) ? entry.ref : "";
  });
}

function createBodyNormalizer({ host }: Publication, draft: PublishedDraft) {
  const path = locateDraft(draft.stem);

  return async (body: string) => {
    const formatted = await host.settler.formatContent(body, path);

    return formatted === undefined ? body : formatted.trim();
  };
}

async function checkSegment(
  { drafts, context, lookup }: Publication,
  draft: PublishedDraft,
  base: Manifest,
) {
  const changes = (
    draft.meaning === "segment" &&
    draft.manifest.subIssues !== undefined &&
    listDraftReferences(draft.manifest.subIssues).join(",") !==
      listClaimedReferences(base.subIssues).join(",")
  );

  const parent = draft.remote?.parent;

  if (!changes || parent === undefined) {
    return [];
  }

  const { type } = await lookup.find(parent);

  const outside = (
    type === context.contractNames.types.plan &&
    !drafts.some(({ stem }) => {
      const parsed = parseStem(stem);

      return (
        parsed?.kind === "issue" &&
        isSameIssue(
          {
            repository: resolveStem(parsed, context).repository,
            number: parsed.number,
          },
          parent,
        )
      );
    })
  );

  return outside
    ? [
        `${draft.stem}: changes the Segment's \`subIssues\` while the plan holding it is outside the set: publish them together`,
      ]
    : [];
}

export async function fetchPublishedDraft(
  publication: Publication,
  draft: PublishedDraft,
): Promise<readonly string[]> {
  const { host, context, numbers } = publication;

  const { access, target } = draft;

  const { number } = findPublishedLocation(draft, context, numbers);

  const file = locateFetchedIssue(draft.stem);

  const fetched = await readDraft(host.workspace.filesystem, file);

  if (fetched === undefined) {
    return [
      `${draft.stem}: no fetched copy at ${file}: claim ${draft.stem} again`,
    ];
  }

  const remote = await fetchIssue(access, number);

  draft.remote = remote;

  const base = toManifest(fetched.manifest.toJS());

  const normalize = createBodyNormalizer(publication, draft);

  // @debt The merge returns the formatted remote body, so publishing a draft whose body is unchanged can rewrite GitHub's body with formatter-only changes.

  const body = mergeDraftBody({
    base: await normalize(
      toDraftBody(fetched.body, access.repository, context, draft.contract),
    ),
    remote: await normalize(
      toDraftBody(remote.body, access.repository, context, draft.contract),
    ),
    local: await normalize(draft.draft.body),
  });

  const { manifest, conflicts } = mergeDraftManifest(
    {
      base,
      remote: readIssueManifest(remote, target, context),
      local: toManifest(draft.draft.manifest.toJS()),
    },
    context.contractNames,
  );

  const lines = assemble(body === undefined && ["body"], conflicts).map(
    (key) => {
      return `${draft.stem}: \`${key}\` changed both in the draft and on GitHub since the claim: merge ${draft.stem}'s change into the draft`;
    },
  );

  if (lines.length > 0) {
    return lines;
  }

  draft.body = body ?? draft.body;

  for (const [key, value] of entries(manifest)) {
    draft.draft.manifest.set(key, draft.draft.manifest.createNode(value));
  }

  draft.manifest = validate(
    createManifestSchema(
      context.snapshot,
      access.repository,
      context.contractNames,
    ),
    manifest,
    `merged manifest of ${draft.stem}`,
  );

  return checkSegment(publication, draft, base);
}
