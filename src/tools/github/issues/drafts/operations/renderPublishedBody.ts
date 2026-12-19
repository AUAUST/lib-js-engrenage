import { isString } from "@auaust/toolkit";

import { renderReference } from "#foundation/references";
import { readApiRepository, splitRepository } from "#tools/github/issues/api";
import {
  isSameIssue,
  parseIssueBody,
  renderExternalWriteMarker,
  renderHeader,
  renderRoadmap,
  type IssueLocation,
  type RoadmapEntry,
} from "#tools/github/issues/contract";
import { roadmapSection } from "#tools/github/issues/contract/constants";
import { findPublishedLocation } from "#tools/github/issues/drafts/utils/findPublishedLocation.ts";
import { insertSection } from "#tools/github/issues/drafts/utils/insertSection.ts";
import { isExternalWrite } from "#tools/github/issues/drafts/utils/isExternalWrite.ts";
import { listDraftReferences } from "#tools/github/issues/drafts/utils/listDraftReferences.ts";
import { readDraftHeader } from "#tools/github/issues/drafts/utils/readDraftHeader.ts";
import { renderDraftReferences } from "#tools/github/issues/drafts/utils/renderDraftReferences.ts";
import { resolveIssueLocation } from "#tools/github/issues/drafts/utils/resolveIssueLocation.ts";
import { splitBodySections } from "#tools/github/issues/drafts/utils/splitBodySections.ts";
import type {
  Publication,
  PublishedDraft,
} from "#tools/github/issues/drafts/types";

async function listMembers(
  { context, client, lookup, drafts, numbers }: Publication,
  location: IssueLocation,
): Promise<readonly IssueLocation[]> {
  const local = drafts.find((draft) => {
    return isSameIssue(
      findPublishedLocation(draft, context, numbers),
      location,
    );
  });

  if (local !== undefined) {
    return local.meaning === "segment"
      ? listDraftReferences(local.manifest.subIssues).map((reference) => {
          return resolveIssueLocation(reference, context, numbers);
        })
      : [];
  }

  const { type } = await lookup.find(location);

  if (type !== context.contractNames.types.segment) {
    return [];
  }

  const children = await client.paginate(
    "GET /repos/{owner}/{repo}/issues/{issue_number}/sub_issues",
    {
      ...splitRepository(location.repository),
      issue_number: location.number,
    },
  );

  return children.map((child) => {
    return {
      repository: readApiRepository(child.repository_url),
      number: child.number,
    };
  });
}

function renderBodyHeader(
  { body, contract, ancestors, access }: PublishedDraft,
  { context, numbers }: Publication,
) {
  const rendered = renderDraftReferences(
    body,
    access.repository,
    context,
    numbers,
  );

  if (contract?.hasHeader !== true) {
    return rendered;
  }

  const header = readDraftHeader(rendered);

  const chain = header === undefined
    ? []
    : ancestors.map((reference) => {
        return renderReference(
          resolveIssueLocation(reference, context, numbers),
          access.repository,
        );
      });

  const marker = isExternalWrite(access.repository, context.repository)
    ? [renderExternalWriteMarker(context.repository), ""]
    : [];

  if (chain.length === 0 && marker.length === 0) {
    return rendered;
  }

  const [, ...sections] = splitBodySections(rendered);

  const headerLines = chain.length === 0 || header === undefined
    ? []
    : [renderHeader(chain, header), ""];

  return [...marker, ...headerLines, ...sections.flatMap(({ lines }) => lines)]
    .join("\n")
    .trimEnd();
}

export async function renderPublishedBody(
  publication: Publication,
  draft: PublishedDraft,
): Promise<string> {
  const { contract, manifest, access } = draft;

  const { context, numbers } = publication;

  const body = renderBodyHeader(draft, publication);

  if (contract?.subIssues !== "roadmap" || manifest.subIssues === undefined) {
    return body;
  }

  const located = manifest.subIssues
    .filter((entry): entry is RoadmapEntry => !isString(entry))
    .map((entry) => {
      return {
        entry,
        location: resolveIssueLocation(entry.ref, context, numbers),
      };
    });

  const entries = located.map(({ entry, location }) => {
    return {
      ...entry,
      ref: renderReference(location, access.repository),
      gist: renderDraftReferences(
        entry.gist,
        access.repository,
        context,
        numbers,
      ),
    };
  });

  const members = new Map(
    await Promise.all(
      located.map(async ({ location }) => {
        const children = await listMembers(publication, location);

        return [
          renderReference(location, access.repository),
          children.map((child) => {
            return renderReference(child, access.repository);
          }),
        ] as const;
      }),
    ),
  );

  const headings = parseIssueBody(body).sections.map(({ name }) => name);

  return insertSection(
    body,
    roadmapSection,
    renderRoadmap(entries, headings, members),
    contract.sections,
  );
}
